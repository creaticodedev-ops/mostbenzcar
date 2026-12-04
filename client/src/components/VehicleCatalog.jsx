import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import { useI18n } from '../i18n/I18nContext'
import { assets } from '../assets/assets'
import { compareCarsForDisplay, groupCarsByCategory } from '../utils/vehicleCategories'
import { getDisplayDailyPrices, getPromotionBadgeLabel } from '../utils/promotionDisplay'
import { carDisplayName } from '../utils/carDisplay'
import { applyPhotoFit } from '../utils/photoFit'
import { IconArrowRight, IconCalendar, IconCar, IconFuel, IconGear, IconUsers } from './home/icons'
import './vehicleCatalog.css'

const PAGE_LIMIT = 8
const AUTO_FILTER = '__automatic__'

const Glyph = ({ children }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)

const CategoryGlyph = ({ name }) => {
  const key = String(name || '').toLowerCase()
  if (key === AUTO_FILTER || key === 'automatic') return <IconGear size={18} />
  if (key === 'van') {
    return (
      <Glyph>
        <path d="M3 7h11l3 4h4v6h-2" />
        <path d="M3 17h2" />
        <path d="M3 7v10" />
        <circle cx="7.5" cy="17" r="1.6" />
        <circle cx="17.5" cy="17" r="1.6" />
      </Glyph>
    )
  }
  if (key === 'suv') {
    return (
      <Glyph>
        <path d="M4 16h16" />
        <path d="M6 16l1.2-4.2A2 2 0 0 1 9.1 10h6.2a2 2 0 0 1 1.9 1.4L18.4 16" />
        <path d="M8 10l1.2-2.2h5.6L16 10" />
        <circle cx="8" cy="16.5" r="1.5" />
        <circle cx="16" cy="16.5" r="1.5" />
      </Glyph>
    )
  }
  return <IconCar size={18} />
}

const carImage = (car) => car?.image || car?.images?.[0] || assets.car_image1
const isAutomatic = (car) => /auto/i.test(String(car?.transmission || ''))

const priceOf = (car) => {
  const prices = car?.displayPromotion ? getDisplayDailyPrices(car) : null
  if (prices) return prices
  return { original: Number(car?.pricePerDay) || 0, final: Number(car?.pricePerDay) || 0, showStrike: false }
}

const labelFor = (t, group, value) => {
  const key = `carDetails.${group}.${value}`
  const label = t(key)
  return !label || label === key ? value : label
}

const categoryLabel = (t, name) => {
  const key = `catalog.categories.${name}`
  const label = t(key)
  return !label || label === key ? name : label
}

const VehicleCatalog = () => {
  const navigate = useNavigate()
  const { cars, carsLoading } = useAppContext()
  const { t } = useI18n()
  const currency = (import.meta.env.VITE_CURRENCY || 'MAD').trim()
  const [filter, setFilter] = useState('')

  const fleet = useMemo(
    () => (cars || []).filter((car) => car?._id).sort(compareCarsForDisplay),
    [cars],
  )
  const groups = useMemo(() => groupCarsByCategory(fleet), [fleet])
  const hasAutomaticCategory = groups.some((group) => group.category.toLowerCase() === 'automatic')
  const automaticCount = fleet.filter(isAutomatic).length
  const showAutomatic = !hasAutomaticCategory && automaticCount > 0

  const selected = filter === AUTO_FILTER
    ? fleet.filter(isAutomatic)
    : filter
      ? (groups.find((group) => group.category === filter)?.cars || [])
      : fleet
  const visible = selected.slice(0, PAGE_LIMIT)

  const openCar = (car) => {
    navigate(`/car-details/${car._id}`)
    window.scrollTo(0, 0)
  }

  const openCatalog = () => {
    navigate('/cars')
    window.scrollTo(0, 0)
  }

  return (
    <section className="catalog" aria-labelledby="catalog-title">
      <div className="page-pad page-shell">
        <header className="catalog-head">
          <div>
            <p className="catalog-kicker"><span aria-hidden="true" />{t('catalog.eyebrow')}</p>
            <h2 id="catalog-title">
              {t('catalog.titleLead')} <em>{t('catalog.titleAccent')}</em>
            </h2>
            <p className="catalog-lead">{t('catalog.lead')}</p>
          </div>
          <button type="button" className="catalog-view" onClick={openCatalog}>
            {t('catalog.viewAll')}
            <IconArrowRight size={16} />
          </button>
        </header>

        <div className="catalog-filters" role="group" aria-label={t('cars.categoryLabel')}>
          <button type="button" aria-pressed={filter === ''} className={filter === '' ? 'is-active' : ''} onClick={() => setFilter('')}>
            <CategoryGlyph name="all" />
            <span>{t('catalog.all')}</span>
            <span className="catalog-count">{fleet.length}</span>
          </button>
          {groups.map((group) => (
            <button
              key={group.category}
              type="button"
              aria-pressed={filter === group.category}
              className={filter === group.category ? 'is-active' : ''}
              onClick={() => setFilter(group.category)}
            >
              <CategoryGlyph name={group.category} />
              <span>{categoryLabel(t, group.category)}</span>
              <span className="catalog-count">{group.cars.length}</span>
            </button>
          ))}
          {showAutomatic ? (
            <button
              type="button"
              aria-pressed={filter === AUTO_FILTER}
              className={filter === AUTO_FILTER ? 'is-active' : ''}
              onClick={() => setFilter(AUTO_FILTER)}
            >
              <CategoryGlyph name={AUTO_FILTER} />
              <span>{t('catalog.automatic')}</span>
              <span className="catalog-count">{automaticCount}</span>
            </button>
          ) : null}
        </div>

        {carsLoading && !fleet.length ? (
          <div className="catalog-grid" aria-hidden="true">
            {Array.from({ length: 4 }).map((_, index) => <div key={index} className="catalog-skeleton" />)}
          </div>
        ) : !visible.length ? (
          <p className="catalog-empty">{t('catalog.empty')}</p>
        ) : (
          <ul className="catalog-grid" key={filter}>
            {visible.map((car) => {
              const price = priceOf(car)
              const promo = car.displayPromotion ? getPromotionBadgeLabel(car.displayPromotion) : ''
              return (
                <li key={car._id}>
                  <article className="catalog-card">
                    <button type="button" className="catalog-photo" onClick={() => openCar(car)} aria-label={`${t('catalog.details')} — ${carDisplayName(car)}`}>
                      <img
                        src={carImage(car)}
                        alt=""
                        width="1536"
                        height="1024"
                        loading="lazy"
                        decoding="async"
                        onLoad={(event) => applyPhotoFit(event.currentTarget)}
                        onError={(event) => { event.currentTarget.src = assets.car_image1 }}
                      />
                    </button>
                    <div className="catalog-body">
                      {car.category ? <p className="catalog-cat">{categoryLabel(t, car.category)}</p> : null}
                      <h3>{carDisplayName(car)}</h3>
                      {car.year ? <p className="catalog-year">{car.year}</p> : null}
                      <ul className="catalog-specs">
                        {car.seating_capacity ? (
                          <li><IconUsers size={16} /><span>{t('carDetails.seats', { count: car.seating_capacity })}</span></li>
                        ) : null}
                        {car.transmission ? (
                          <li><IconGear size={16} /><span>{labelFor(t, 'gearbox', car.transmission)}</span></li>
                        ) : null}
                        {car.fuel_type ? (
                          <li><IconFuel size={16} /><span>{labelFor(t, 'fuel', car.fuel_type)}</span></li>
                        ) : null}
                      </ul>
                      <div className="catalog-buy">
                        <p className="catalog-price">
                          {promo ? <span className="catalog-promo">{promo}</span> : null}
                          {price.showStrike ? <s>{currency} {price.original}</s> : null}
                          <span className="catalog-amount"><strong>{currency} {price.final}</strong> <span className="catalog-unit">{t('carCard.perDay')}</span></span>
                        </p>
                        <div className="catalog-actions">
                          <button type="button" className="catalog-details" onClick={() => openCar(car)}>
                            {t('cars.details')}
                            <IconArrowRight size={14} />
                          </button>
                          <button type="button" className="catalog-book" onClick={() => openCar(car)}>
                            <IconCalendar size={14} />
                            {t('catalog.bookNow')}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}

export default VehicleCatalog
