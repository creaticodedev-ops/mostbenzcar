import { BRAND_NAME } from '../constants/brand.js'

const readEnv = (key) => {
  const fromVite = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env[key] : ''
  const fromNode = typeof process !== 'undefined' && process.env ? process.env[key] : ''
  return String(fromVite || fromNode || '').trim()
}

/** Public site origin. Empty until VITE_SITE_ORIGIN is set — never another agency's domain. */
export const SITE_ORIGIN = readEnv('VITE_SITE_ORIGIN').replace(/\/$/, '')
export const SITE_NAME = BRAND_NAME

export const resolveSiteOrigin = () => {
  if (SITE_ORIGIN) return SITE_ORIGIN
  if (typeof window !== 'undefined' && window.location?.origin) return window.location.origin
  return ''
}

/** Public business details. Leave blank until MOST BENZ CAR confirms them. */
export const NAP = {
  legalName: BRAND_NAME,
  streetAddress: readEnv('VITE_BUSINESS_ADDRESS'),
  addressLocality: readEnv('VITE_BUSINESS_CITY'),
  addressCountry: readEnv('VITE_BUSINESS_COUNTRY') || 'MA',
  addressRegion: readEnv('VITE_BUSINESS_REGION'),
  postalCode: '',
  telephone: readEnv('VITE_SUPPORT_PHONE'),
  telephoneDisplay: readEnv('VITE_SUPPORT_PHONE_DISPLAY') || readEnv('VITE_SUPPORT_PHONE'),
  email: readEnv('VITE_SUPPORT_EMAIL'),
  get url() {
    return resolveSiteOrigin()
  },
}

export const DEFAULT_OG_IMAGE = `${resolveSiteOrigin()}/brand/airport-1440.webp`

export const absoluteUrl = (path = '/') => {
  const origin = resolveSiteOrigin()
  if (!path) return origin || '/'
  if (String(path).startsWith('http')) return path
  const normalized = String(path).startsWith('/') ? String(path) : `/${path}`
  return origin ? `${origin}${normalized}` : normalized
}
