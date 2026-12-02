import { INSTAGRAM_URL } from '../constants/brand'
import { absoluteUrl, DEFAULT_OG_IMAGE, NAP, resolveSiteOrigin, SITE_NAME } from './constants'

const defined = (obj) => Object.fromEntries(
  Object.entries(obj).filter(([, value]) => {
    if (value == null || value === '') return false
    if (Array.isArray(value) && value.length === 0) return false
    return true
  }),
)

export const organizationJsonLd = () => {
  const origin = resolveSiteOrigin()
  const address = (NAP.streetAddress || NAP.addressLocality)
    ? defined({
      '@type': 'PostalAddress',
      streetAddress: NAP.streetAddress,
      addressLocality: NAP.addressLocality,
      addressRegion: NAP.addressRegion,
      addressCountry: NAP.addressCountry,
    })
    : undefined

  return defined({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: origin,
    logo: origin ? `${origin}/brand/logo.png` : '',
    email: NAP.email,
    telephone: NAP.telephone,
    address,
    sameAs: INSTAGRAM_URL ? [INSTAGRAM_URL] : [],
  })
}

export const websiteJsonLd = () => {
  const origin = resolveSiteOrigin()
  return defined({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: origin,
    inLanguage: 'fr-MA',
    publisher: defined({ '@type': 'Organization', name: SITE_NAME, url: origin }),
  })
}

/** AutoRental markup. Address and phone are included only when configured. */
export const localBusinessJsonLd = () => {
  const origin = resolveSiteOrigin()
  const address = (NAP.streetAddress || NAP.addressLocality)
    ? defined({
      '@type': 'PostalAddress',
      streetAddress: NAP.streetAddress,
      addressLocality: NAP.addressLocality,
      addressRegion: NAP.addressRegion,
      addressCountry: NAP.addressCountry,
    })
    : undefined
  return defined({
    '@context': 'https://schema.org',
    '@type': 'AutoRental',
    name: SITE_NAME,
    image: DEFAULT_OG_IMAGE,
    url: origin,
    telephone: NAP.telephone,
    email: NAP.email,
    address,
    areaServed: {
      '@type': 'Country',
      name: 'Morocco',
    },
  })
}

export const breadcrumbJsonLd = (items = []) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
})

export const faqJsonLd = (faqs = []) => {
  if (!faqs.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

/** ItemList for real vehicle collections visible on the page. */
export const itemListJsonLd = (name, path, items = []) => {
  if (!items.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    url: absoluteUrl(path),
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  }
}
export const vehicleProductJsonLd = (car, path) => {
  if (!car?.brand || !car?.model) return null
  const name = `${car.brand} ${car.model}`.trim()
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description: `Location ${name} au Maroc avec ${SITE_NAME}.`,
    brand: { '@type': 'Brand', name: car.brand },
    category: car.category || undefined,
    url: absoluteUrl(path),
  }
  if (car.image) data.image = car.image
  if (typeof car.pricePerDay === 'number' && car.pricePerDay > 0) {
    data.offers = {
      '@type': 'Offer',
      priceCurrency: 'MAD',
      price: String(car.pricePerDay),
      url: absoluteUrl(path),
    }
    if (car.isAvaliable === false) {
      data.offers.availability = 'https://schema.org/OutOfStock'
    } else if (car.isAvaliable === true) {
      data.offers.availability = 'https://schema.org/InStock'
    }
  }
  return data
}

export const toJsonLdScript = (nodes) =>
  (Array.isArray(nodes) ? nodes : [nodes])
    .filter(Boolean)
    .map((node) => JSON.stringify(node))
