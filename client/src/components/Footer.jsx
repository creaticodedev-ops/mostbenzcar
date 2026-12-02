import React, { useMemo } from 'react'
import { assets } from '../assets/assets'
import { useI18n } from '../i18n/I18nContext'
import { Link } from 'react-router-dom'
import { BRAND_NAME, INSTAGRAM_URL } from '../constants/brand'
import { getPublishedCities } from '../seo/data/cities'
import { SEO_CATEGORIES } from '../seo/data/categories'
import { useAppContext } from '../context/AppContext'
import { airportsFromLocations } from '../seo/data/airports'
import { NAP } from '../seo/constants'
import './home/homeSections.css'

const Footer = () => {
  const { t } = useI18n()
  const { pickupLocations } = useAppContext()
  const cities = getPublishedCities().slice(0, 6)
  const airports = useMemo(() => airportsFromLocations(pickupLocations).slice(0, 4), [pickupLocations])

  return (
    <footer className="mbc-footer">
      <div className="page-pad page-shell mbc-footer-inner">
      <div
        className="mbc-footer-grid"
      >
        <div className="max-w-sm w-full">
          <img
            src={assets.logo}
            alt={BRAND_NAME}
            width={176}
            height={44}
            loading="lazy"
            decoding="async"
            className="mbc-footer-logo"
          />

          <p className="leading-relaxed">
            {t('footer.description')}
          </p>

          {(INSTAGRAM_URL || NAP.email) ? (
            <div className="flex items-center gap-4 mt-6">
              {INSTAGRAM_URL ? (
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${BRAND_NAME} Instagram`}
                  className="inline-flex"
                >
                  <img src={assets.instagram_logo} className="w-5 h-5 hover:opacity-70 transition" alt="" />
                </a>
              ) : null}
              {NAP.email ? (
                <a
                  href={`mailto:${NAP.email}`}
                  aria-label="Email"
                  data-analytics-source="footer_social"
                  className="inline-flex"
                >
                  <img src={assets.gmail_logo} className="w-5 h-5 hover:opacity-70 transition" alt="" />
                </a>
              ) : null}
            </div>
          ) : null}
        </div>

        <div
          className="mbc-footer-links"
        >
          <div>
            <h2>{t('footer.quickLinks')}</h2>
            <ul className="mt-4 flex flex-col gap-2">
              <li><Link className="hover:text-gray-700 transition" to="/">{t('footer.home')}</Link></li>
              <li><Link className="hover:text-gray-700 transition" to="/cars">{t('footer.browseCars')}</Link></li>
              <li><Link to="/location-voiture-maroc">{t('footer.moroccoGuide')}</Link></li>
              <li><Link to="/location-voiture">{t('footer.cityGuides')}</Link></li>
              <li><Link to="/location-voiture-aeroport">{t('footer.airports')}</Link></li>
              <li><Link to="/guide">{t('footer.guides')}</Link></li>
              <li><Link className="hover:text-gray-700 transition" to="/a-propos">{t('footer.aboutUs')}</Link></li>
              <li><Link className="hover:text-gray-700 transition" to="/contact">{t('footer.contact')}</Link></li>
              <li><Link className="hover:text-gray-700 transition" to="/faq">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <h2>{t('footer.cities')}</h2>
            <ul className="mt-4 flex flex-col gap-2">
              {cities.map((c) => (
                <li key={c.slug}>
                  <Link className="hover:text-gray-700 transition" to={`/location-voiture/${c.slug}`}>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2>{t('footer.categories')}</h2>
            <ul className="mt-4 flex flex-col gap-2">
              {SEO_CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link className="hover:text-gray-700 transition" to={`/cars/${c.slug}`}>
                    {c.name}
                  </Link>
                </li>
              ))}
              {airports.map((a) => (
                <li key={a.slug}>
                  <Link className="hover:text-gray-700 transition" to={`/location-voiture-aeroport/${a.slug}`}>
                    {a.iata ? `Aéroport ${a.iata}` : a.locationName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <h2>{t('footer.contact')}</h2>
            <ul className="mt-4 flex flex-col gap-2 break-words">
              {NAP.streetAddress || NAP.addressLocality ? (
                <li>{[NAP.streetAddress, NAP.addressLocality].filter(Boolean).join(', ')}</li>
              ) : (
                <li>{t('footer.contactPending')}</li>
              )}
              {NAP.telephone ? (
                <li>
                  <a
                    href={`tel:${NAP.telephone}`}
                    data-analytics-source="footer"
                    className="hover:text-gray-700 transition"
                  >
                    {NAP.telephoneDisplay}
                  </a>
                </li>
              ) : null}
              {NAP.email ? (
                <li>
                  <a
                    href={`mailto:${NAP.email}`}
                    data-analytics-source="footer"
                    className="hover:text-gray-700 transition"
                  >
                    {NAP.email}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>
      </div>

      <div
        className="mbc-footer-base"
      >
        <p className="text-xs sm:text-sm">© {new Date().getFullYear()} {BRAND_NAME}. {t('footer.rights')}</p>

        <div className="mbc-footer-legal">
          <ul>
            <li>
              <Link className="hover:text-gray-800 transition" to="/confidentialite">
                {t('footer.privacy')}
              </Link>
            </li>
            <li>
              <Link className="hover:text-gray-800 transition" to="/conditions-de-location">
                {t('footer.terms')}
              </Link>
            </li>
            <li>
              <Link className="hover:text-gray-800 transition" to="/confidentialite">
                {t('footer.cookies')}
              </Link>
            </li>
          </ul>
          <Link
            to="/owner"
            rel="nofollow"
            className="text-[10px] text-gray-400/70 hover:text-gray-500 transition tracking-wide"
          >
            {t('footer.staffPortal')}
          </Link>
        </div>
      </div>
      </div>
    </footer>
  )
}

export default Footer
