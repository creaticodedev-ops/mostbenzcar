/** Public Google review URL. Empty until MOST BENZ CAR provides its own listing. */
const read = (key) => {
  const fromVite = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env[key] : ''
  const fromNode = typeof process !== 'undefined' && process.env ? process.env[key] : ''
  return String(fromVite || fromNode || '').trim()
}

export const GOOGLE_REVIEW_URL = read('VITE_GOOGLE_REVIEW_URL') || read('GOOGLE_REVIEW_URL')

export default GOOGLE_REVIEW_URL
