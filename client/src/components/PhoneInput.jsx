import React from 'react'
import PhoneInputBase from 'react-phone-number-input'
import { getCountryCallingCode, isValidPhoneNumber } from 'libphonenumber-js'
import { AdminSelect } from '../admin/ui'
import 'react-phone-number-input/style.css'

const AdminCountrySelect = ({ value, onChange, options = [], disabled, iconComponent: Icon, 'aria-label': ariaLabel }) => {
  const mapped = options.filter((option) => option.value).map((option) => {
    let code = option.value
    try { code = `+${getCountryCallingCode(option.value)}` } catch { /* keep the country code */ }
    return {
      value: option.value,
      label: option.label,
      hint: code,
      triggerLabel: code,
      keywords: `${option.label} ${option.value} ${code}`,
    }
  })
  return (
    <div className="admin-phone-country">
      {Icon && value ? <Icon country={value} label="" aria-hidden="true" /> : null}
      <AdminSelect
        aria-label={ariaLabel || 'Country'}
        value={value || ''}
        disabled={disabled}
        options={mapped}
        onChange={(event) => onChange(event.target.value || undefined)}
      />
    </div>
  )
}

const defaultInputClass =
  'h-12 border border-borderColor px-3 rounded-lg w-full bg-white text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/30'

const PhoneInput = ({
  id,
  value,
  onChange,
  required = false,
  defaultCountry = 'MA',
  className = '',
  inputClassName = '',
  placeholder = '',
  variant = 'public',
}) => (
  <PhoneInputBase
    international
    defaultCountry={defaultCountry}
    countryCallingCodeEditable={false}
    value={value || undefined}
    onChange={(next) => onChange(next || '')}
    className={`phone-input-field ${variant === 'admin' ? 'admin-phone' : ''} ${className}`}
    countrySelectComponent={variant === 'admin' ? AdminCountrySelect : undefined}
    numberInputProps={{
      id,
      className: `${variant === 'admin' ? 'admin-input' : defaultInputClass} ${inputClassName}`.trim(),
      required,
      autoComplete: 'tel',
      inputMode: 'tel',
      enterKeyHint: 'done',
      placeholder,
    }}
  />
)

export const isPhoneValid = (value) => {
  if (!value) return false
  try {
    return isValidPhoneNumber(value)
  } catch {
    return false
  }
}

export default PhoneInput
