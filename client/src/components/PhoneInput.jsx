import React from 'react'
import PhoneInputBase from 'react-phone-number-input'
import { isValidPhoneNumber } from 'libphonenumber-js'
import 'react-phone-number-input/style.css'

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
}) => (
  <PhoneInputBase
    international
    defaultCountry={defaultCountry}
    countryCallingCodeEditable={false}
    value={value || undefined}
    onChange={(next) => onChange(next || '')}
    className={`phone-input-field ${className}`}
    numberInputProps={{
      id,
      className: `${defaultInputClass} ${inputClassName}`.trim(),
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
