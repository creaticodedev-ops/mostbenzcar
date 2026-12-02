import { serviceCopy, serviceName, ServiceIcon } from './bookingGlyphs'
import { publicCopy } from '../../utils/publicCopy'

const money = (currency, amount) => `${currency}${amount}`

export default function BookingExtras({
  services = [],
  selected = [],
  currency,
  language,
  t,
  onChange,
}) {
  const qtyOf = (key) => selected.find((item) => item.key === key)?.quantity || 0

  if (!services.length) {
    return <p className="text-sm leading-relaxed text-muted">{t('carDetails.extrasEmpty')}</p>
  }

  return (
    <ul className="divide-y divide-borderColor/70">
      {services.map((service) => {
        const quantity = qtyOf(service.key)
        const on = quantity > 0
        const max = Math.max(1, Number(service.maxQuantity) || 1)
        const name = publicCopy(serviceName(service, language)) || serviceName(service, language)
        const description = publicCopy(serviceCopy(service, 'description', language))
        const conditions = publicCopy(serviceCopy(service, 'conditions', language))
        const configured = service.price != null && service.pricingType !== 'quote'
        let priceLabel = t('carDetails.extrasUnconfigured')
        if (configured && Number(service.price) === 0) priceLabel = t('carDetails.free')
        else if (configured && service.pricingType === 'per_day') {
          priceLabel = t('carDetails.extrasPerDay', { price: money(currency, service.price) })
        } else if (configured) {
          priceLabel = t('carDetails.extrasFixed', { price: money(currency, service.price) })
        }

        return (
          <li key={service.key} className="py-3.5 first:pt-0 last:pb-0">
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ring-1 transition ${
                  on ? 'bg-primary/10 text-primary ring-primary/20' : 'bg-[#faf7f5] text-ink/70 ring-black/[0.04]'
                }`}
              >
                <ServiceIcon name={service.icon} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-[1.05rem] leading-tight text-ink">{name}</p>
                    {description ? (
                      <p className="mt-1 text-[13px] leading-relaxed text-muted">{description}</p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    aria-label={name}
                    onClick={() => onChange(service.key, on ? 0 : 1)}
                    className={`relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition cursor-pointer ${
                      on ? 'bg-primary' : 'bg-black/10'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition ${
                        on ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <p className="mt-2 text-[13px] font-medium text-ink">{priceLabel}</p>
                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] leading-relaxed text-muted">
                  {service.deposit != null && Number(service.deposit) > 0 ? (
                    <span>{t('carDetails.extrasDeposit', { price: money(currency, service.deposit) })}</span>
                  ) : null}
                  {configured && service.requiresConfirmation ? <span>{t('carDetails.extrasConfirm')}</span> : null}
                </div>
                {conditions ? <p className="mt-1.5 text-[12px] leading-relaxed text-muted/90">{conditions}</p> : null}
                {on && max > 1 ? (
                  <div className="mt-3 inline-flex items-center gap-1 rounded-full border border-borderColor/80 bg-white p-1">
                    <button
                      type="button"
                      className="flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-light cursor-pointer"
                      aria-label={t('carDetails.extrasQuantity')}
                      onClick={() => onChange(service.key, quantity - 1)}
                    >
                      −
                    </button>
                    <span className="min-w-6 text-center text-sm font-semibold tabular-nums">{quantity}</span>
                    <button
                      type="button"
                      className="flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-light cursor-pointer disabled:opacity-40"
                      aria-label={t('carDetails.extrasQuantity')}
                      disabled={quantity >= max}
                      onClick={() => onChange(service.key, Math.min(max, quantity + 1))}
                    >
                      +
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
