import { serviceDisplayName } from '../../../../shared/optionalServices'

const Row = ({ label, value, tone = 'muted', hint }) => (
  <li className="flex items-start justify-between gap-3 text-[13px]">
    <span className="min-w-0 text-muted">
      {label}
      {hint ? <span className="mt-0.5 block text-[11px] leading-relaxed text-muted/80">{hint}</span> : null}
    </span>
    <span className={`shrink-0 font-medium tabular-nums ${tone === 'good' ? 'text-emerald-700' : 'text-ink'}`}>{value}</span>
  </li>
)

export default function PriceLedger({
  breakdown,
  currency,
  t,
  language = 'fr',
  car,
  daysLabel = '',
  compact = false,
}) {
  const ready = Boolean(breakdown?.ready)
  const lines = Array.isArray(breakdown?.optionalServices) ? breakdown.optionalServices : []
  const hasDeposit = lines.some((line) => Number(line.depositTotal) > 0)

  return (
    <div className={compact ? '' : 'overflow-hidden rounded-2xl border border-borderColor/70 bg-[#faf7f5]/70'}>
      {!compact ? (
        <div className="flex items-end justify-between gap-3 border-b border-borderColor/60 px-4 py-3.5">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">{t('carDetails.summaryTitle')}</p>
            {car ? (
              <p className="mt-1 truncate font-display text-lg leading-none text-ink">{car.brand} {car.model}</p>
            ) : null}
            {ready && daysLabel ? <p className="mt-1.5 text-xs text-muted">{daysLabel}</p> : null}
          </div>
          {car?.pricePerDay != null ? (
            <p className="shrink-0 text-right text-sm font-semibold tabular-nums text-ink">
              {currency}{car.pricePerDay}
              <span className="text-xs font-normal text-muted">{t('carDetails.perDay')}</span>
            </p>
          ) : null}
        </div>
      ) : null}

      {!ready ? (
        <p className="px-4 py-4 text-sm leading-relaxed text-muted">{t('carDetails.priceHint')}</p>
      ) : (
        <ul className={`space-y-2.5 ${compact ? '' : 'px-4 py-3.5'}`}>
          <Row label={t('carDetails.rentalPrice')} value={`${currency}${breakdown.rentalPrice}`} />
          <Row
            label={t('carDetails.pickupDeliveryFee')}
            value={breakdown.pickupDeliveryFee <= 0 ? t('carDetails.free') : `${currency}${breakdown.pickupDeliveryFee}`}
          />
          <Row
            label={t('carDetails.dropoffDeliveryFee')}
            value={breakdown.dropoffDeliveryFee <= 0 ? t('carDetails.free') : `${currency}${breakdown.dropoffDeliveryFee}`}
          />
          {(breakdown.extraDriverFee || 0) > 0 ? (
            <Row label={t('carDetails.extraDriverFee')} value={`${currency}${breakdown.extraDriverFee}`} />
          ) : null}
          {lines.map((line) => {
            const name = serviceDisplayName(line, language)
            const qty = Number(line.quantity) > 1 ? ` × ${line.quantity}` : ''
            const value = line.includedInTotal
              ? `${currency}${line.amount}`
              : t('carDetails.pricePending')
            const hint = Number(line.depositTotal) > 0
              ? t('carDetails.extrasDeposit', { price: `${currency}${line.depositTotal}` })
              : ''
            return <Row key={line.key} label={`${name}${qty}`} value={value} hint={hint} />
          })}
          {(breakdown.discountTotal || 0) > 0 ? (
            <Row label={t('carDetails.discounts')} value={`−${currency}${breakdown.discountTotal}`} tone="good" />
          ) : null}
        </ul>
      )}

      <div className={`flex items-end justify-between gap-3 bg-ink px-4 py-3.5 text-white ${compact ? 'mt-3 rounded-2xl' : ''}`}>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">{t('carDetails.estimatedTotal')}</p>
          {hasDeposit ? <p className="mt-1 text-[11px] leading-relaxed text-white/55">{t('carDetails.depositSeparate')}</p> : (
            <p className="mt-1 text-[11px] text-white/55">{t('carDetails.noHiddenFees')}</p>
          )}
        </div>
        <p className="font-display text-[1.65rem] font-semibold leading-none tabular-nums">
          {ready ? `${currency}${breakdown.total}` : '—'}
        </p>
      </div>
    </div>
  )
}
