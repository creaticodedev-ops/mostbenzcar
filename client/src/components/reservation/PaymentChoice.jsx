import { PaymentIcon } from './bookingGlyphs'

const OPTIONS = [
  { id: 'tpe', title: 'paymentTpe', hint: 'paymentTpeHint' },
  { id: 'bank_transfer', title: 'paymentTransfer', hint: 'paymentTransferHint' },
  { id: 'cash', title: 'paymentCash', hint: 'paymentCashHint' },
]

export default function PaymentChoice({ value, onChange, t, invalid = false }) {
  return (
    <div
      role="radiogroup"
      aria-label={t('carDetails.paymentTitle')}
      aria-invalid={invalid || undefined}
      className="grid gap-2.5"
    >
      {OPTIONS.map((option) => {
        const selected = value === option.id
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.id)}
            className={`flex w-full items-start gap-3 rounded-2xl border px-3.5 py-3 text-left transition cursor-pointer ${
              selected
                ? 'border-primary/45 bg-[#faf6f4] shadow-[0_0_0_3px_rgba(143,31,31,0.08)]'
                : 'border-borderColor/80 bg-white hover:border-ink/15'
            } ${invalid && !selected ? 'border-red-200' : ''}`}
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ring-1 ${
                selected ? 'bg-primary text-white ring-primary' : 'bg-[#faf7f5] text-ink/75 ring-black/[0.04]'
              }`}
            >
              <PaymentIcon name={option.id} />
            </span>
            <span className="min-w-0 flex-1 pt-0.5">
              <span className="block font-display text-[1.05rem] leading-tight text-ink">{t(`carDetails.${option.title}`)}</span>
              <span className="mt-1 block text-[13px] leading-relaxed text-muted">{t(`carDetails.${option.hint}`)}</span>
            </span>
            <span
              className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                selected ? 'border-primary bg-primary text-white' : 'border-borderColor bg-white'
              }`}
              aria-hidden
            >
              {selected ? (
                <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                </svg>
              ) : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}
