import { pickLocale } from '../../../../shared/optionalServices'

const stroke = {
  fill: 'none',
  viewBox: '0 0 24 24',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

export function ServiceIcon({ name, className = 'h-5 w-5' }) {
  if (name === 'jawaz') {
    return (
      <svg className={className} {...stroke}>
        <path d="M4 16.5V7.8A1.8 1.8 0 015.8 6h12.4A1.8 1.8 0 0120 7.8v8.7" />
        <path d="M3 16.5h18" />
        <path d="M7 16.5v1.2A1.3 1.3 0 008.3 19h1.4A1.3 1.3 0 0011 17.7v-1.2M13 16.5v1.2a1.3 1.3 0 001.3 1.3h1.4a1.3 1.3 0 001.3-1.3v-1.2" />
        <path d="M8 10.5h3.2M8 13h2" />
      </svg>
    )
  }
  if (name === 'baby_seat') {
    return (
      <svg className={className} {...stroke}>
        <path d="M8 11.5a3 3 0 116 0" />
        <path d="M7.5 14.5h9.2a2 2 0 012 2.2l-.4 2.3H8.2L7 16.2a2 2 0 01.5-1.7z" />
        <path d="M9 19.2v1.3M15.2 19.2v1.3M6.5 11.2C5.2 12.2 4.5 13.6 4.5 15" />
      </svg>
    )
  }
  if (name === 'driver') {
    return (
      <svg className={className} {...stroke}>
        <circle cx="12" cy="8" r="3" />
        <path d="M6 19.2a6 6 0 0112 0" />
      </svg>
    )
  }
  if (name === 'gps') {
    return (
      <svg className={className} {...stroke}>
        <path d="M12 21s6-5.2 6-10a6 6 0 10-12 0c0 4.8 6 10 6 10z" />
        <circle cx="12" cy="11" r="1.6" />
      </svg>
    )
  }
  if (name === 'shield') {
    return (
      <svg className={className} {...stroke}>
        <path d="M12 3.5l7 2.4v6.2c0 4.2-2.8 6.8-7 8.4-4.2-1.6-7-4.2-7-8.4V5.9l7-2.4z" />
        <path d="M9 12.1l2 2 4-4.2" />
      </svg>
    )
  }
  return (
    <svg className={className} {...stroke}>
      <path d="M12 5.5v13M5.5 12h13" />
    </svg>
  )
}

export function PaymentIcon({ name, className = 'h-5 w-5' }) {
  if (name === 'tpe') {
    return (
      <svg className={className} {...stroke}>
        <rect x="6" y="3.5" width="12" height="17" rx="2" />
        <path d="M9 7.5h6M9 10.5h3" />
        <path d="M8.5 15.5h7" />
      </svg>
    )
  }
  if (name === 'bank_transfer') {
    return (
      <svg className={className} {...stroke}>
        <path d="M4 10.5l8-5 8 5" />
        <path d="M6.5 10.5V17M12 10.5V17M17.5 10.5V17" />
        <path d="M4.5 17.5h15" />
      </svg>
    )
  }
  return (
    <svg className={className} {...stroke}>
      <rect x="3.5" y="7" width="17" height="11" rx="2" />
      <path d="M3.5 11h17" />
      <circle cx="8" cy="14.2" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function serviceName(service, lang) {
  return pickLocale(service?.name, lang) || service?.key || ''
}

export function serviceCopy(service, field, lang) {
  return pickLocale(service?.[field], lang)
}
