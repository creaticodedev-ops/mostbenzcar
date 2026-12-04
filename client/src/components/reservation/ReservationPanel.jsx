import React, { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion'
import PhoneInput, { isPhoneValid } from '../PhoneInput'
import LocationSelect from './LocationSelect'
import ReservationDateTimes from './ReservationDateTimes'
import BookingStepper from './BookingStepper'
import BookingExtras from './BookingExtras'
import PaymentChoice from './PaymentChoice'
import PriceLedger from './PriceLedger'
import { serviceDisplayName } from '../../../../shared/optionalServices'
import { booking } from '../ui/bookingUi'
import { applyPhotoFit } from '../../utils/photoFit'

const fieldInput =
  'cd-input min-w-0 flex-1 border-0 bg-transparent py-2.5 text-base leading-none text-ink placeholder:text-muted/55 focus:outline-none focus:ring-0'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const Label = ({ children, htmlFor, hint }) => (
  <label htmlFor={htmlFor} className={`mb-2 flex items-baseline justify-between gap-3 ${booking.label}`}>
    <span>{children}</span>
    {hint ? <span className="text-[10px] font-medium normal-case tracking-normal text-muted/80">{hint}</span> : null}
  </label>
)

const IconWrap = ({ children }) => <span className={booking.iconWrap}>{children}</span>

const shell = (invalid) =>
  `${booking.fieldShell}${invalid ? ' border-red-400 focus-within:border-red-400 focus-within:shadow-[0_0_0_4px_rgba(220,38,38,0.12)]' : ''}`

const Icons = {
  user: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 20.25a8.25 8.25 0 0115 0" />
    </svg>
  ),
  mail: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25H4.5a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5H4.5a2.25 2.25 0 00-2.25 2.25m19.5 0v-.243a2.25 2.25 0 00-1.07-1.916l-7.5-4.615a2.25 2.25 0 00-2.36 0L3.32 4.91a2.25 2.25 0 00-1.07 1.916V6.75" />
    </svg>
  ),
  phone: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.907 1.21a12.042 12.042 0 01-5.516-5.517l1.21-.907a.75.75 0 00.417-1.173l-1.106-4.423A.75.75 0 006.58 3.42H5.208A2.25 2.25 0 003 5.625v1.372z" />
    </svg>
  ),
  note: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
    </svg>
  ),
  tag: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581a2.25 2.25 0 003.182 0l4.209-4.209a2.25 2.25 0 000-3.182L11.16 3.66A2.25 2.25 0 009.568 3z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
    </svg>
  ),
  warn: (
    <svg className="mt-px h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
    </svg>
  ),
}

const SectionHead = ({ title, subtitle }) => (
  <header className="mb-3">
    <h3 className="font-display text-[1.35rem] font-medium leading-tight text-ink">{title}</h3>
    {subtitle ? <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{subtitle}</p> : null}
  </header>
)

const ReviewBlock = ({ title, onEdit, editLabel, children }) => (
  <section className="border-t border-borderColor/70 py-3.5 first:border-t-0 first:pt-0">
    <div className="mb-2 flex items-center justify-between gap-3">
      <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">{title}</h3>
      <button type="button" onClick={onEdit} className="text-[11px] font-semibold text-primary cursor-pointer hover:underline">
        {editLabel}
      </button>
    </div>
    <div className="space-y-1 text-sm leading-relaxed text-ink/85">{children}</div>
  </section>
)

const preferenceLabel = (value, t) => {
  if (value === 'tpe') return t('carDetails.paymentTpe')
  if (value === 'bank_transfer') return t('carDetails.paymentTransfer')
  if (value === 'cash') return t('carDetails.paymentCash')
  return ''
}

export default function ReservationPanel({
  car,
  form,
  setForm,
  pickupDate,
  setPickupDate,
  returnDate,
  setReturnDate,
  bookableLocations,
  pickupLoc,
  returnLoc,
  priceBreakdown,
  currency,
  submitting,
  onWhatsAppSubmit,
  t,
  language = 'fr',
  optionalServices = [],
  formatFeeLabel,
  minDate,
  minRentalDays = null,
  maxRentalDays = null,
  advanceBookingDays = 365,
  pickupHoursStart = '08:00',
  pickupHoursEnd = '20:00',
  returnHoursStart = '08:00',
  returnHoursEnd = '20:00',
  unavailablePeriods = [],
  dateError = '',
  rulesLoading = false,
  promoError = '',
  quoting = false,
}) {
  const reduceMotion = useReducedMotion()
  const ready = priceBreakdown?.ready && !dateError && !rulesLoading && minRentalDays != null
  const cardRef = useRef(null)
  const mounted = useRef(false)

  const [step, setStep] = useState(0)
  const [furthest, setFurthest] = useState(0)
  const [showIssue, setShowIssue] = useState(false)

  const steps = useMemo(
    () => [
      { key: 'trip', label: t('carDetails.stepTrip') },
      { key: 'options', label: t('carDetails.stepOptions') },
      { key: 'contact', label: t('carDetails.stepContact') },
      { key: 'review', label: t('carDetails.stepReview') },
    ],
    [t],
  )
  const lastStep = steps.length - 1

  const airports = useMemo(
    () => bookableLocations.filter((loc) => loc.locationType === 'airport'),
    [bookableLocations],
  )
  const airportOn = airports.some((loc) => String(loc._id) === String(form.pickupLocationId))

  const toggleAirport = () => {
    if (!airports.length) return
    if (airportOn) {
      const office = bookableLocations.find((loc) => loc.locationType !== 'airport') || bookableLocations[0]
      if (!office) return
      const returnIsAirport = airports.some((loc) => String(loc._id) === String(form.returnLocationId))
      setForm({
        ...form,
        pickupLocationId: office._id,
        returnLocationId: returnIsAirport ? office._id : form.returnLocationId,
      })
      return
    }
    const airport = airports[0]
    setForm({ ...form, pickupLocationId: airport._id, returnLocationId: airport._id })
  }

  const locationOptions = useMemo(
    () =>
      bookableLocations.map((loc) => ({
        value: loc._id,
        label: formatFeeLabel(loc),
        short: loc.name,
        keywords: `${loc.name} ${loc.address} ${loc.city || ''}`,
      })),
    [bookableLocations, formatFeeLabel],
  )

  const tripIssue = useMemo(() => {
    if (rulesLoading) return t('carDetails.rulesLoading')
    if (!pickupDate || !returnDate) return t('carDetails.datesRequired')
    if (dateError) return dateError
    if (!form.pickupLocationId || !form.returnLocationId) return t('carDetails.selectLocations')
    return ''
  }, [rulesLoading, pickupDate, returnDate, dateError, form.pickupLocationId, form.returnLocationId, t])

  const paymentIssue = form.paymentPreference ? '' : t('carDetails.paymentRequired')

  const firstName = form.firstName || ''
  const lastName = form.lastName || ''
  const firstInvalid = !firstName.trim()
  const lastInvalid = !lastName.trim()
  const nameInvalid = firstInvalid || lastInvalid
  const phoneInvalid = !isPhoneValid(form.phone)
  const emailInvalid = !EMAIL_RE.test(String(form.email || '').trim())
  const contactIssue = nameInvalid
    ? t('carDetails.nameRequired')
    : phoneInvalid
      ? t('carDetails.invalidPhone')
      : emailInvalid
        ? t('carDetails.emailRequired')
        : ''

  const currentIssue = step === 0 ? tripIssue : step === 1 ? paymentIssue : step === 2 ? contactIssue : ''

  useEffect(() => {
    setShowIssue(false)
  }, [step])

  useEffect(() => {
    if (!currentIssue) setShowIssue(false)
  }, [currentIssue])

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    const el = cardRef.current
    if (!el) return
    if (el.getBoundingClientRect().top < 0) {
      el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
    }
  }, [step, reduceMotion])

  const goTo = (next) => {
    setStep(next)
    setFurthest((prev) => Math.max(prev, next))
  }

  const setNamePart = (key, value) => {
    const nextFirst = key === 'firstName' ? value : firstName
    const nextLast = key === 'lastName' ? value : lastName
    setForm({
      ...form,
      firstName: nextFirst,
      lastName: nextLast,
      fullName: [nextFirst, nextLast].map((part) => part.trim()).filter(Boolean).join(' '),
    })
  }

  const goNext = () => {
    if (currentIssue) {
      setShowIssue(true)
      if (step === 2) {
        const fieldId = firstInvalid ? 'firstName' : lastInvalid ? 'lastName' : phoneInvalid ? 'phone' : 'email'
        window.requestAnimationFrame(() => document.getElementById(fieldId)?.focus())
      }
      return
    }
    if (step < lastStep) goTo(step + 1)
  }

  const onFormSubmit = (event) => {
    event.preventDefault()
    if (step < lastStep) {
      goNext()
      return
    }
    if (submitting || !ready || tripIssue || contactIssue || paymentIssue) {
      setShowIssue(true)
      return
    }
    onWhatsAppSubmit(event)
  }

  const setExtra = (key, quantity) => {
    setForm((current) => {
      const rest = (current.selectedExtras || []).filter((item) => item.key !== key)
      if (quantity > 0) rest.push({ key, quantity })
      return { ...current, selectedExtras: rest }
    })
  }

  const daysLabel = ready && priceBreakdown.days > 0
    ? t('carDetails.rentalDays', {
      days: priceBreakdown.days,
      rate: `${currency}${priceBreakdown.pricePerDay}`,
    })
    : ''

  const pickupShort = pickupLoc ? formatFeeLabel(pickupLoc) : ''
  const returnShort = returnLoc ? formatFeeLabel(returnLoc) : ''
  const selectedLines = Array.isArray(priceBreakdown?.optionalServices) ? priceBreakdown.optionalServices : []

  const slide = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
      initial: { opacity: 0, y: 10 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
    }

  const showFieldError = showIssue && step === 2

  return (
    <Motion.div
      initial="hidden"
      animate="show"
      className="lg:sticky lg:top-[5.5rem] lg:self-start"
    >
      <div ref={cardRef} className="cd-panel">
        <div className="cd-panel-head">
          <div className="cd-panel-title-row">
            <span className="cd-panel-mark" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3.5" y="5" width="17" height="15" rx="2" />
                <path d="M8 3.5V7M16 3.5V7M3.5 10h17" />
              </svg>
            </span>
            <div>
              <h2 className="cd-panel-title">{t('carDetails.bookingHeadline')}</h2>
              <p className="cd-panel-lead">{t('carDetails.bookingSubtitle')}</p>
            </div>
          </div>
          <BookingStepper steps={steps} current={step} furthest={furthest} onStepSelect={goTo} />
        </div>

        <form onSubmit={onFormSubmit} className="px-5 py-5 sm:px-7 sm:py-6" noValidate>
          <AnimatePresence initial={false} mode="wait">
            <Motion.div
              key={steps[step].key}
              initial={slide.initial}
              animate={slide.animate}
              exit={slide.exit}
              transition={{ duration: reduceMotion ? 0.12 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              {step === 0 ? (
                <>
                  <ReservationDateTimes
                    pickupDate={pickupDate}
                    returnDate={returnDate}
                    setPickupDate={setPickupDate}
                    setReturnDate={setReturnDate}
                    minDate={minDate}
                    minRentalDays={minRentalDays}
                    maxRentalDays={maxRentalDays}
                    advanceBookingDays={advanceBookingDays}
                    pickupHoursStart={pickupHoursStart}
                    pickupHoursEnd={pickupHoursEnd}
                    returnHoursStart={returnHoursStart}
                    returnHoursEnd={returnHoursEnd}
                    unavailablePeriods={unavailablePeriods}
                    rulesLoading={rulesLoading}
                    dateError={dateError}
                  />
                  <div className="grid gap-4">
                    <div>
                      <Label>{t('carDetails.pickupLocation')}</Label>
                      <LocationSelect
                        id="pickupLocation"
                        value={form.pickupLocationId}
                        onChange={(id) => setForm({ ...form, pickupLocationId: id })}
                        options={locationOptions}
                        placeholder={t('carDetails.selectPickup')}
                      />
                    </div>
                    <div>
                      <Label>{t('carDetails.dropoffLocation')}</Label>
                      <LocationSelect
                        id="returnLocation"
                        value={form.returnLocationId}
                        onChange={(id) => setForm({ ...form, returnLocationId: id })}
                        options={locationOptions}
                        placeholder={t('carDetails.selectDropoff')}
                      />
                    </div>
                  </div>
                  {airports.length ? (
                    <button
                      type="button"
                      className={`cd-airport${airportOn ? ' is-on' : ''}`}
                      aria-pressed={airportOn}
                      onClick={toggleAirport}
                    >
                      <span className="cd-airport-icon" aria-hidden="true">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M2 16l20-6-20-6 4 6-4 6z" />
                          <path d="M8 16v3M6.5 19h5" />
                        </svg>
                      </span>
                      <span className="cd-airport-copy">
                        <strong>{t('carDetails.airportDelivery')}</strong>
                        <span>{t('carDetails.airportDeliveryHint')}</span>
                      </span>
                      <span className="cd-switch" aria-hidden="true"><span /></span>
                    </button>
                  ) : null}
                </>
              ) : null}

              {step === 1 ? (
                <>
                  <section>
                    <SectionHead title={t('carDetails.extrasTitle')} subtitle={t('carDetails.extrasSubtitle')} />
                    <BookingExtras
                      services={optionalServices}
                      selected={form.selectedExtras || []}
                      currency={currency}
                      language={language}
                      t={t}
                      onChange={setExtra}
                    />
                  </section>
                  <section>
                    <SectionHead title={t('carDetails.paymentTitle')} subtitle={t('carDetails.paymentSubtitle')} />
                    <PaymentChoice
                      value={form.paymentPreference}
                      onChange={(paymentPreference) => setForm({ ...form, paymentPreference })}
                      t={t}
                      invalid={showIssue && Boolean(paymentIssue)}
                    />
                  </section>
                </>
              ) : null}

              {step === 2 ? (
                <>
                  <section className="cd-info" aria-labelledby="customer-info-title">
                    <header className="cd-info-head">
                      <span className="cd-info-icon" aria-hidden="true">{Icons.user}</span>
                      <div>
                        <h3 id="customer-info-title" className="cd-info-title">{t('carDetails.yourDetails')}</h3>
                        <p className="cd-info-lead">{t('carDetails.detailsIntro')}</p>
                      </div>
                    </header>

                    <div className="cd-info-grid">
                      <div>
                        <label className="cd-field-label" htmlFor="firstName">
                          {t('carDetails.firstName')}<span className="cd-req" aria-hidden="true"> *</span>
                        </label>
                        <div className={shell(showFieldError && firstInvalid)}>
                          <IconWrap>{Icons.user}</IconWrap>
                          <input
                            id="firstName"
                            type="text"
                            className={fieldInput}
                            value={firstName}
                            onChange={(e) => setNamePart('firstName', e.target.value)}
                            autoComplete="given-name"
                            autoCapitalize="words"
                            enterKeyHint="next"
                            required
                            aria-required="true"
                            aria-invalid={showFieldError && firstInvalid}
                            placeholder={t('carDetails.firstNamePlaceholder')}
                          />
                        </div>
                        {showFieldError && firstInvalid ? <p className="cd-field-error">{t('carDetails.nameRequired')}</p> : null}
                      </div>
                      <div>
                        <label className="cd-field-label" htmlFor="lastName">
                          {t('carDetails.lastName')}<span className="cd-req" aria-hidden="true"> *</span>
                        </label>
                        <div className={shell(showFieldError && lastInvalid)}>
                          <IconWrap>{Icons.user}</IconWrap>
                          <input
                            id="lastName"
                            type="text"
                            className={fieldInput}
                            value={lastName}
                            onChange={(e) => setNamePart('lastName', e.target.value)}
                            autoComplete="family-name"
                            autoCapitalize="words"
                            enterKeyHint="next"
                            required
                            aria-required="true"
                            aria-invalid={showFieldError && lastInvalid}
                            placeholder={t('carDetails.lastNamePlaceholder')}
                          />
                        </div>
                        {showFieldError && lastInvalid ? <p className="cd-field-error">{t('carDetails.nameRequired')}</p> : null}
                      </div>
                    </div>

                    <div>
                      <label className="cd-field-label" htmlFor="email">
                        {t('carDetails.email')}<span className="cd-req" aria-hidden="true"> *</span>
                      </label>
                      <div className={shell(showFieldError && emailInvalid)}>
                        <IconWrap>{Icons.mail}</IconWrap>
                        <input
                          id="email"
                          type="email"
                          inputMode="email"
                          className={fieldInput}
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          autoComplete="email"
                          enterKeyHint="next"
                          required
                          aria-required="true"
                          placeholder={t('carDetails.emailPlaceholder')}
                          aria-invalid={showFieldError && emailInvalid}
                        />
                      </div>
                      {showFieldError && emailInvalid ? <p className="cd-field-error">{t('carDetails.emailRequired')}</p> : <p className="cd-field-hint">{t('carDetails.emailHint')}</p>}
                    </div>

                    <div>
                      <label className="cd-field-label" htmlFor="phone">
                        {t('carDetails.phone')}<span className="cd-req" aria-hidden="true"> *</span>
                      </label>
                      <div className={`${shell(showFieldError && phoneInvalid)} cd-phone`}>
                        <PhoneInput
                          id="phone"
                          value={form.phone}
                          onChange={(phone) => setForm({ ...form, phone: phone || '' })}
                          inputClassName="cd-input !h-full !border-0 !bg-transparent !px-0 !shadow-none !text-base"
                        />
                      </div>
                      {showFieldError && phoneInvalid ? <p className="cd-field-error">{t('carDetails.invalidPhone')}</p> : <p className="cd-field-hint">{t('carDetails.phoneHint')}</p>}
                    </div>
                  </section>
                  <div>
                    <Label htmlFor="promoCode" hint={t('carDetails.optionalField')}>{t('carDetails.promoCode')}</Label>
                    <div className={booking.fieldShell}>
                      <IconWrap>{Icons.tag}</IconWrap>
                      <input
                        id="promoCode"
                        type="text"
                        className={`${fieldInput} uppercase`}
                        value={form.promoCode || ''}
                        onChange={(e) => setForm({ ...form, promoCode: e.target.value.toUpperCase() })}
                        autoComplete="off"
                        spellCheck={false}
                        placeholder={t('carDetails.promoCodePlaceholder')}
                      />
                    </div>
                    <p className="mt-1.5 text-[12px] text-muted">{t('carDetails.promoHint')}</p>
                    {quoting ? <p className="mt-1 text-[11px] text-muted">{t('carDetails.promoChecking')}</p> : null}
                    {promoError && form.promoCode ? <p className="mt-1 text-[11px] text-red-600">{promoError}</p> : null}
                    {!promoError && (priceBreakdown?.discountTotal || 0) > 0 ? (
                      <p className="mt-1 text-[11px] text-emerald-700">
                        {t('carDetails.promoApplied', { amount: `${currency}${priceBreakdown.discountTotal}` })}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <Label htmlFor="notes" hint={t('carDetails.optionalField')}>{t('carDetails.notes')}</Label>
                    <div className={`${booking.fieldShell} h-auto min-h-[5.5rem] items-start py-3`}>
                      <IconWrap>{Icons.note}</IconWrap>
                      <textarea
                        id="notes"
                        rows={2}
                        className={`${fieldInput} min-h-[3.5rem] resize-none py-1 leading-relaxed`}
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        placeholder={t('carDetails.notesPlaceholder')}
                      />
                    </div>
                  </div>
                </>
              ) : null}

              {step === 3 ? (
                <div>
                  <SectionHead title={t('carDetails.reviewTitle')} subtitle={t('carDetails.reviewSubtitle')} />
                  {tripIssue ? (
                    <div className={`mb-3 ${booking.notice} ${booking.noticeError}`} role="alert">
                      {Icons.warn}
                      <button type="button" onClick={() => goTo(0)} className="min-w-0 text-left underline cursor-pointer">{tripIssue}</button>
                    </div>
                  ) : null}
                  <ReviewBlock title={t('carDetails.sectionTrip')} onEdit={() => goTo(0)} editLabel={t('carDetails.editStep')}>
                    <div className="cd-review-vehicle">
                      {car.image ? <img src={car.image} alt="" width="1536" height="1024" onLoad={(event) => applyPhotoFit(event.currentTarget)} /> : null}
                      <div>
                        <p className="font-medium text-ink">{car.brand} {car.model}</p>
                        <p>{daysLabel || t('carDetails.priceHint')}</p>
                        <p>{String(pickupDate || '').replace('T', ' ')} → {String(returnDate || '').replace('T', ' ')}</p>
                      </div>
                    </div>
                  </ReviewBlock>
                  <ReviewBlock title={t('carDetails.sectionLocations')} onEdit={() => goTo(0)} editLabel={t('carDetails.editStep')}>
                    <p>{t('carDetails.pickupLocation')}: {pickupShort || '—'}</p>
                    <p>{t('carDetails.dropoffLocation')}: {returnShort || '—'}</p>
                  </ReviewBlock>
                  <ReviewBlock title={t('carDetails.sectionExtras')} onEdit={() => goTo(1)} editLabel={t('carDetails.editStep')}>
                    {selectedLines.length ? selectedLines.map((line) => (
                      <p key={line.key}>
                        {serviceDisplayName(line, language)}
                        {Number(line.quantity) > 1 ? ` × ${line.quantity}` : ''}
                        {' · '}
                        {line.includedInTotal ? `${currency}${line.amount}` : t('carDetails.pricePending')}
                      </p>
                    )) : <p className="text-muted">{t('carDetails.noExtras')}</p>}
                  </ReviewBlock>
                  <ReviewBlock title={t('carDetails.sectionPayment')} onEdit={() => goTo(1)} editLabel={t('carDetails.editStep')}>
                    <p>{preferenceLabel(form.paymentPreference, t) || t('carDetails.paymentRequired')}</p>
                  </ReviewBlock>
                  <ReviewBlock title={t('carDetails.sectionContact')} onEdit={() => goTo(2)} editLabel={t('carDetails.editStep')}>
                    <p>{form.fullName}</p>
                    <p>{form.phone}</p>
                    <p className="break-all">{form.email}</p>
                    {form.notes ? <p className="text-muted">{form.notes}</p> : null}
                  </ReviewBlock>
                  <div className="mt-4">
                    <PriceLedger
                      breakdown={ready ? priceBreakdown : { ...priceBreakdown, ready: false }}
                      currency={currency}
                      t={t}
                      language={language}
                      car={car}
                      daysLabel={daysLabel}
                    />
                  </div>
                </div>
              ) : null}
            </Motion.div>
          </AnimatePresence>

          {step < lastStep && ready ? (
            <div className={`mt-6 ${quoting ? 'opacity-80' : ''}`}>
              <PriceLedger breakdown={priceBreakdown} currency={currency} t={t} language={language} compact />
            </div>
          ) : null}

          {showIssue && currentIssue ? (
            <div className={`mt-4 ${booking.notice} ${booking.noticeError}`} role="alert">
              {Icons.warn}
              <span className="min-w-0">{currentIssue}</span>
            </div>
          ) : null}

          <div className="sticky bottom-0 z-10 -mx-5 mt-5 border-t border-borderColor/70 bg-white/95 px-5 pt-4 backdrop-blur-md booking-safe-bottom sm:-mx-7 sm:px-7 lg:static lg:mx-0 lg:mt-6 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            {step < lastStep && ready ? (
              <div className="mb-3 flex items-baseline justify-between gap-3 lg:hidden">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                  {t('carDetails.estimatedTotal')}
                </span>
                <span className="font-display text-xl font-semibold tabular-nums text-ink">
                  {currency}{priceBreakdown.total}
                </span>
              </div>
            ) : null}
            <div className="cd-actions">
              {step > 0 ? (
                <button
                  type="button"
                  onClick={() => goTo(step - 1)}
                  className="cd-back"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                  </svg>
                  <span>{t('carDetails.previous')}</span>
                </button>
              ) : null}

              {step < lastStep ? (
                <button
                  type="button"
                  onClick={goNext}
                  className="cd-cta booking-tap"
                >
                  {t('carDetails.continue')}
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting || !ready || Boolean(tripIssue || contactIssue || paymentIssue)}
                  className={`cd-cta booking-tap${submitting ? ' is-pending' : ''}`}
                >
                  {submitting ? t('carDetails.submitting') : t('carDetails.submitRequest')}
                </button>
              )}
            </div>
            <p className="cd-reassure">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
                <path strokeLinecap="round" d="M9 12l2 2 4-4" />
              </svg>
              <span>{step < lastStep ? t('carDetails.noCard') : t('carDetails.requestHint')}</span>
            </p>
          </div>
        </form>
      </div>
    </Motion.div>
  )
}
