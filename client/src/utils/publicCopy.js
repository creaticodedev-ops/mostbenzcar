/**
 * Customer-facing copy. Development fixtures stay in the database for local
 * testing, but their markers must not appear on the public site.
 */
const FIXTURE_SENTENCE = /\[DEV TEST DATA\][^.]*(?:\.|$)/gi

export const isFixtureCopy = (value) => {
  const text = String(value ?? '').trim()
  if (!text) return false
  return /\[DEV TEST DATA\]|^development test\b|^dev test$/i.test(text)
}

export const publicCopy = (value) => {
  const original = String(value ?? '').trim()
  if (!original) return ''
  if (/^development test\b/i.test(original) || /^dev test$/i.test(original)) return ''

  const cleaned = original
    .replace(FIXTURE_SENTENCE, ' ')
    .replace(/\bFictional record\.?/gi, ' ')
    .replace(/\bNot a confirmed commercial offering\.?/gi, ' ')
    .replace(/\bReplace before production\.?/gi, ' ')
    .replace(/\bDEV TEST\b/gi, ' ')
    .replace(/^\s*DEV\s+/i, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,])/g, '$1')
    .trim()

  if (!cleaned || cleaned.length < 2) return ''
  return cleaned
}

/** Shared homepage marketing asset. It is not a photograph of a specific vehicle. */
const MARKETING_IMAGES = new Set([
  '/brand/mercedes.webp',
])

export const isMarketingImage = (url) => {
  const path = String(url || '').trim().split('?')[0]
  if (!path) return false
  return MARKETING_IMAGES.has(path) || path.endsWith('/brand/mercedes.webp')
}

export const vehiclePhotos = (car) => {
  const seen = new Set()
  const photos = []
  for (const raw of [car?.image, ...(Array.isArray(car?.images) ? car.images : [])]) {
    const url = typeof raw === 'string' ? raw.trim() : ''
    if (!url || seen.has(url) || isMarketingImage(url)) continue
    seen.add(url)
    photos.push(url)
  }
  return photos
}
