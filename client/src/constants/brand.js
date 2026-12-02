import { BRAND_COLORS, BRAND_NAME, BRAND_SLUG, BRAND_TAGLINE } from '../../../shared/brand.js'

const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {}

const pick = (key) => String(env[key] ?? '').trim()

export { BRAND_COLORS, BRAND_NAME, BRAND_SLUG, BRAND_TAGLINE }

/** Empty until MOST BENZ CAR provides the real channel. Never fall back to another agency. */
export const INSTAGRAM_URL = pick('VITE_INSTAGRAM_URL')
export const SUPPORT_PHONE = pick('VITE_SUPPORT_PHONE')
export const SUPPORT_EMAIL = pick('VITE_SUPPORT_EMAIL')
export const SUPPORT_WHATSAPP = pick('VITE_WHATSAPP_BUSINESS_NUMBER')

/**
 * Public search hint only. The server booking settings remain the authority
 * and are configured per agency (default 1 day, overridable with MIN_RENTAL_DAYS).
 */
const parsedMin = Number(pick('VITE_MIN_RENTAL_DAYS'))
export const PUBLIC_MIN_RENTAL_DAYS = Number.isFinite(parsedMin) && parsedMin >= 1
  ? Math.round(parsedMin)
  : 1

export default BRAND_NAME
