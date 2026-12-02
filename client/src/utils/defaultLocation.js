/** Optional default city. Empty until MOST BENZ CAR sets VITE_DEFAULT_PICKUP_CITY. */
export const DEFAULT_PICKUP_CITY = String(
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_DEFAULT_PICKUP_CITY) || '',
).trim()

const matchesCity = (value) =>
  String(value || '').trim().toLowerCase() === DEFAULT_PICKUP_CITY.toLowerCase()

/** Location `_id` for Safi within a (possibly car-filtered) location list. */
export const findDefaultLocationId = (locations = []) => {
  if (!Array.isArray(locations) || locations.length === 0) return ''
  const byCity = locations.find((loc) => matchesCity(loc.city))
  if (byCity?._id) return String(byCity._id)
  const byName = locations.find((loc) => String(loc.name || '').toLowerCase().includes(DEFAULT_PICKUP_CITY.toLowerCase()))
  return byName?._id ? String(byName._id) : ''
}

/** City name for the public search picker (Hero). */
export const findDefaultCityName = (cities = []) => {
  if (!DEFAULT_PICKUP_CITY || !Array.isArray(cities) || cities.length === 0) return ''
  return cities.find((city) => matchesCity(city)) || ''
}
