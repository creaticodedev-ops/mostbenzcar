/**
 * Optional services pricing: configured prices are charged, missing prices are not,
 * deposits stay out of the total, and existing bookings keep their totals.
 */
import assert from 'node:assert/strict'
import { calculateBookingPrice } from '../services/pricingEngine.js'
import { alignBookingCommercials } from '../../shared/rentalDuration.js'
import {
  includedServicesTotal,
  normalizePaymentPreference,
  repriceStoredExtras,
  resolveSelections,
  publicCatalog,
  DEFAULT_OPTIONAL_SERVICES,
} from '../../shared/optionalServices.js'

let passed = 0
const check = (name, fn) => {
  fn()
  passed += 1
  console.log('ok', name)
}

const pickup = new Date('2026-06-01T10:00:00Z')
const ret = new Date('2026-06-04T10:00:00Z')

check('defaults expose Jawaz and baby seat without a price', () => {
  const catalog = publicCatalog(DEFAULT_OPTIONAL_SERVICES)
  assert.equal(catalog.length, 2)
  assert.equal(catalog[0].key, 'jawaz')
  assert.equal(catalog[1].key, 'baby_seat')
  assert.equal(catalog[0].price, null)
  assert.equal(catalog[1].priceConfigured, false)
})

check('unconfigured extras are not charged and client amounts are ignored', () => {
  const lines = resolveSelections(DEFAULT_OPTIONAL_SERVICES, [
    { key: 'jawaz', quantity: 1, amount: 9999, unitPrice: 500 },
    { key: 'baby_seat', quantity: 2, price: 80 },
    { key: 'gps', quantity: 1, amount: 40 },
  ], 3)
  assert.equal(lines.length, 2)
  assert.equal(includedServicesTotal(lines), 0)
  assert.equal(lines[0].includedInTotal, false)
  assert.equal(lines[0].requiresConfirmation, true)
  assert.equal(lines[1].quantity, 2)
  const priced = calculateBookingPrice({
    pricePerDay: 250,
    pickupDate: pickup,
    returnDate: ret,
    serviceCharges: lines,
  })
  assert.equal(priced.rentalPrice, 750)
  assert.equal(priced.total, 750)
  assert.equal(priced.optionalServicesTotal, 0)
})

check('configured per-day and fixed prices are added, deposits are not', () => {
  const catalog = [
    {
      ...DEFAULT_OPTIONAL_SERVICES[0],
      price: 40,
      deposit: 300,
      pricingType: 'fixed',
      requiresConfirmation: false,
    },
    {
      ...DEFAULT_OPTIONAL_SERVICES[1],
      price: 25,
      pricingType: 'per_day',
      maxQuantity: 2,
      requiresConfirmation: false,
    },
  ]
  const lines = resolveSelections(catalog, [
    { key: 'jawaz', quantity: 1 },
    { key: 'baby_seat', quantity: 2 },
  ], 3)
  assert.equal(lines[0].amount, 40)
  assert.equal(lines[0].depositTotal, 300)
  assert.equal(lines[1].amount, 150)
  const priced = calculateBookingPrice({
    pricePerDay: 250,
    pickupDate: pickup,
    returnDate: ret,
    pickupDeliveryFee: 100,
    dropoffDeliveryFee: 0,
    serviceCharges: lines,
  })
  assert.equal(priced.total, 750 + 100 + 40 + 150)
  assert.ok(priced.total < priced.total + lines[0].depositTotal)
  assert.equal(priced.optionalServicesTotal, 190)
})

check('inactive services are hidden and a quote-type service is not charged', () => {
  const lines = resolveSelections([
    { ...DEFAULT_OPTIONAL_SERVICES[0], active: false, price: 90 },
    { ...DEFAULT_OPTIONAL_SERVICES[1], pricingType: 'quote', price: 50, available: true, active: true },
  ], [
    { key: 'jawaz', quantity: 1 },
    { key: 'baby_seat', quantity: 1 },
  ], 4)
  assert.equal(lines.length, 1)
  assert.equal(lines[0].key, 'baby_seat')
  assert.equal(lines[0].amount, 0)
  assert.equal(lines[0].includedInTotal, false)
})

check('stored per-day extras scale when the rental is longer', () => {
  const stored = resolveSelections([
    { ...DEFAULT_OPTIONAL_SERVICES[1], price: 20, pricingType: 'per_day', requiresConfirmation: false },
  ], [{ key: 'baby_seat', quantity: 1 }], 3)
  assert.equal(stored[0].amount, 60)
  const longer = repriceStoredExtras(stored, 5)
  assert.equal(longer[0].amount, 100)
  assert.equal(longer[0].unitPrice, 20)
})

check('existing reservations without extras keep their total', () => {
  const booking = {
    pickupDate: pickup,
    returnDate: ret,
    price: 750,
    priceBreakdown: {
      days: 3,
      pricePerDay: 250,
      rentalPrice: 750,
      pickupDeliveryFee: 0,
      dropoffDeliveryFee: 0,
      extraDriverFee: 0,
      discountTotal: 0,
      subtotal: 750,
      total: 750,
    },
  }
  alignBookingCommercials(booking)
  assert.equal(booking.price, 750)
  assert.equal(booking.priceBreakdown.total, 750)
})

check('payment preference accepts only the three offline methods', () => {
  assert.equal(normalizePaymentPreference('tpe'), 'tpe')
  assert.equal(normalizePaymentPreference('bank_transfer'), 'bank_transfer')
  assert.equal(normalizePaymentPreference('cash'), 'cash')
  assert.equal(normalizePaymentPreference('card'), '')
  assert.equal(normalizePaymentPreference(''), '')
})

console.log(`\n${passed} checks passed`)
