/**
 * Optional rental services (Jawaz, baby seat, and anything an agency adds later).
 *
 * Prices come only from agency configuration. A missing price is never invented:
 * the line stays visible and is excluded from the total until the agency confirms it.
 * Deposits are informational and are never added to the rental total.
 * Client-submitted amounts are ignored — only key and quantity are read.
 */

const LOCALES = ['fr', 'en', 'es']

export const PAYMENT_PREFERENCES = ['tpe', 'bank_transfer', 'cash']

export const SERVICE_ICONS = ['jawaz', 'baby_seat', 'driver', 'gps', 'shield', 'plus']

export const PRICING_TYPES = ['fixed', 'per_day', 'quote']

const toMoney = (value) => {
  const n = Number(value)
  if (!Number.isFinite(n) || n < 0) return 0
  return Math.round(n * 100) / 100
}

const emptyLocale = () => ({ fr: '', en: '', es: '' })

export const pickLocale = (value, lang = 'fr') => {
  if (!value) return ''
  if (typeof value === 'string') return value
  const code = LOCALES.includes(lang) ? lang : 'fr'
  return String(value[code] || value.fr || value.en || value.es || '').trim()
}

const localeField = (value, max) => {
  const out = emptyLocale()
  if (typeof value === 'string') {
    out.fr = value.trim().slice(0, max)
    return out
  }
  if (!value || typeof value !== 'object') return out
  for (const code of LOCALES) {
    out[code] = String(value[code] || '').trim().slice(0, max)
  }
  return out
}

const slugKey = (value) => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '_')
  .replace(/^_+|_+$/g, '')
  .slice(0, 40)

/** null = not configured. 0 = configured and free. */
const optionalMoney = (value) => {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  if (!Number.isFinite(n) || n < 0) return null
  return Math.round(n * 100) / 100
}

const clampQty = (value, max) => {
  const n = Math.round(Number(value))
  if (!Number.isFinite(n) || n < 1) return 0
  return Math.min(Math.max(1, Number(max) || 1), n)
}

export const DEFAULT_OPTIONAL_SERVICES = [
  {
    key: 'jawaz',
    icon: 'jawaz',
    name: {
      fr: 'Appareil Jawaz',
      en: 'Jawaz device',
      es: 'Dispositivo Jawaz',
    },
    description: {
      fr: 'Boîtier de télépéage pour les autoroutes marocaines.',
      en: 'Toll tag for Moroccan motorways.',
      es: 'Dispositivo de telepeaje para las autopistas de Marruecos.',
    },
    conditions: {
      fr: 'La location et la caution éventuelle sont distinctes du prix de la voiture. Les péages consommés sont facturés à part et ne sont pas inclus dans le total.',
      en: 'The rental fee and any deposit are separate from the car price. Motorway tolls are billed separately and are not included in the total.',
      es: 'El alquiler y cualquier depósito son independientes del precio del coche. Los peajes se facturan aparte y no están incluidos en el total.',
    },
    pricingType: 'fixed',
    price: null,
    deposit: null,
    maxQuantity: 1,
    active: true,
    available: true,
    requiresConfirmation: true,
  },
  {
    key: 'baby_seat',
    icon: 'baby_seat',
    name: {
      fr: 'Siège bébé',
      en: 'Baby seat',
      es: 'Silla de bebé',
    },
    description: {
      fr: 'Siège enfant pour les plus jeunes passagers.',
      en: 'Child seat for the youngest passengers.',
      es: 'Silla infantil para los pasajeros más pequeños.',
    },
    conditions: {
      fr: 'La disponibilité est confirmée avec votre demande. Aucun montant n’est ajouté tant que le tarif n’est pas configuré.',
      en: 'Availability is confirmed with your request. Nothing is added until a price is configured.',
      es: 'La disponibilidad se confirma con su solicitud. No se añade ningún importe mientras la tarifa no esté configurada.',
    },
    pricingType: 'per_day',
    price: null,
    deposit: null,
    maxQuantity: 2,
    active: true,
    available: true,
    requiresConfirmation: true,
  },
]

export const normalizeService = (raw = {}, fallbackKey = '') => {
  const name = localeField(raw.name, 120)
  const description = localeField(raw.description, 600)
  const conditions = localeField(raw.conditions, 1000)
  const key = slugKey(raw.key || fallbackKey || name.fr || name.en || name.es || 'service') || 'service'
  const pricingType = PRICING_TYPES.includes(raw.pricingType) ? raw.pricingType : 'fixed'
  const icon = SERVICE_ICONS.includes(raw.icon) ? raw.icon : 'plus'
  const price = optionalMoney(raw.price)
  const deposit = optionalMoney(raw.deposit)
  let maxQuantity = Math.round(Number(raw.maxQuantity))
  if (!Number.isFinite(maxQuantity)) maxQuantity = 1
  maxQuantity = Math.min(8, Math.max(1, maxQuantity))

  return {
    key,
    icon,
    name,
    description,
    conditions,
    pricingType,
    price,
    deposit,
    maxQuantity,
    active: raw.active !== false,
    available: raw.available !== false,
    requiresConfirmation: Boolean(raw.requiresConfirmation) || price == null || pricingType === 'quote',
  }
}

export const normalizeCatalog = (raw) => {
  const list = Array.isArray(raw) ? raw : []
  const used = new Set()
  const out = []
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const name = localeField(item.name, 120)
    if (!name.fr && !name.en && !name.es) continue
    let service = normalizeService({ ...item, name })
    let key = service.key
    let n = 2
    while (used.has(key)) {
      key = `${service.key}_${n++}`.slice(0, 48)
    }
    used.add(key)
    service = { ...service, key }
    out.push(service)
  }
  return out
}

export const publicCatalog = (catalog) => normalizeCatalog(catalog)
  .filter((service) => service.active && service.available)
  .map((service) => ({
    key: service.key,
    icon: service.icon,
    name: service.name,
    description: service.description,
    conditions: service.conditions,
    pricingType: service.pricingType,
    price: service.price,
    deposit: service.deposit,
    maxQuantity: service.maxQuantity,
    active: true,
    available: true,
    requiresConfirmation: service.requiresConfirmation,
    priceConfigured: service.price != null && service.pricingType !== 'quote',
  }))

const lineFrom = ({
  service,
  quantity,
  pricingType,
  unitPrice,
  priceConfigured,
  days,
  names,
  descriptions,
  conditionTexts,
}) => {
  const rentalDays = Math.max(0, Number(days) || 0)
  let amount = 0
  let includedInTotal = false
  if (priceConfigured && unitPrice != null) {
    amount = pricingType === 'per_day'
      ? toMoney(unitPrice * rentalDays * quantity)
      : toMoney(unitPrice * quantity)
    includedInTotal = true
  }
  const deposit = service.deposit == null ? null : toMoney(service.deposit)
  return {
    key: service.key,
    icon: service.icon || 'plus',
    name: pickLocale(names, 'fr') || service.key,
    names,
    description: pickLocale(descriptions, 'fr'),
    descriptions,
    conditions: pickLocale(conditionTexts, 'fr'),
    conditionTexts,
    pricingType,
    unitPrice: priceConfigured ? unitPrice : null,
    quantity,
    amount,
    deposit,
    depositTotal: deposit == null ? 0 : toMoney(deposit * quantity),
    includedInTotal,
    requiresConfirmation: !priceConfigured || Boolean(service.requiresConfirmation),
    priceConfigured,
  }
}

/**
 * Authoritative pricing. `selections` may only contribute key + quantity.
 */
export const resolveSelections = (catalog, selections, days) => {
  const byKey = new Map(
    normalizeCatalog(catalog)
      .filter((service) => service.active && service.available)
      .map((service) => [service.key, service]),
  )
  const seen = new Set()
  const lines = []
  for (const sel of Array.isArray(selections) ? selections : []) {
    const key = slugKey(sel?.key)
    if (!key || seen.has(key)) continue
    const service = byKey.get(key)
    if (!service) continue
    seen.add(key)
    const quantity = clampQty(sel?.quantity, service.maxQuantity)
    if (quantity < 1) continue
    const priceConfigured = service.price != null && service.pricingType !== 'quote'
    lines.push(lineFrom({
      service,
      quantity,
      pricingType: service.pricingType,
      unitPrice: priceConfigured ? toMoney(service.price) : null,
      priceConfigured,
      days,
      names: service.name,
      descriptions: service.description,
      conditionTexts: service.conditions,
    }))
  }
  return lines
}

/** Recompute stored booking lines when the rental length changes. Unit prices stay frozen. */
export const repriceStoredExtras = (stored, days) => {
  const lines = []
  for (const raw of Array.isArray(stored) ? stored : []) {
    const key = slugKey(raw?.key)
    if (!key) continue
    const quantity = clampQty(raw.quantity, raw.maxQuantity || 8)
    if (quantity < 1) continue
    const pricingType = PRICING_TYPES.includes(raw.pricingType) ? raw.pricingType : 'fixed'
    const priceConfigured = Boolean(raw.priceConfigured) && raw.unitPrice != null && pricingType !== 'quote'
    const names = localeField(raw.names || raw.name, 120)
    if (!names.fr && raw.name) names.fr = String(raw.name).slice(0, 120)
    lines.push(lineFrom({
      service: {
        key,
        icon: raw.icon,
        deposit: optionalMoney(raw.deposit),
        requiresConfirmation: raw.requiresConfirmation,
      },
      quantity,
      pricingType,
      unitPrice: priceConfigured ? toMoney(raw.unitPrice) : null,
      priceConfigured,
      days,
      names,
      descriptions: localeField(raw.descriptions || raw.description, 600),
      conditionTexts: localeField(raw.conditionTexts || raw.conditions, 1000),
    }))
  }
  return lines
}

export const includedServicesTotal = (lines) => toMoney(
  (Array.isArray(lines) ? lines : []).reduce(
    (sum, line) => sum + (line?.includedInTotal ? toMoney(line.amount) : 0),
    0,
  ),
)

/**
 * Swap optional-service amounts on a breakdown without touching rental, fees, or discounts.
 * Used so the screen can follow the customer's toggles before the next server quote returns.
 */
export const applyServiceLines = (breakdown, lines) => {
  const base = breakdown && typeof breakdown === 'object' ? breakdown : {}
  const nextLines = Array.isArray(lines) ? lines : []
  const prev = includedServicesTotal(base.optionalServices)
  const next = includedServicesTotal(nextLines)
  const subtotal = toMoney(Math.max(0, Number(base.subtotal || 0) - prev + next))
  const discountTotal = toMoney(base.discountTotal || 0)
  const total = toMoney(Math.max(0, subtotal - discountTotal))
  return {
    ...base,
    optionalServices: nextLines,
    optionalServicesTotal: next,
    subtotal,
    total,
  }
}

export const normalizePaymentPreference = (value) => {
  const key = String(value || '').trim().toLowerCase()
  return PAYMENT_PREFERENCES.includes(key) ? key : ''
}

export const serviceDisplayName = (line, lang = 'fr') => {
  if (!line) return ''
  return pickLocale(line.names || line.name, lang) || line.name || line.key || ''
}

export const serviceDisplayText = (line, field, lang = 'fr') => {
  if (!line) return ''
  const map = {
    description: line.descriptions || line.description,
    conditions: line.conditionTexts || line.conditions,
    name: line.names || line.name,
  }
  return pickLocale(map[field] ?? line[field], lang)
}
