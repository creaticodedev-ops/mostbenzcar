import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import { useI18n } from '../i18n/I18nContext'
import { VEHICLE_CATEGORIES, compareCarsForDisplay } from '../utils/vehicleCategories'
import { formatLocationsDisplay, getCarLocations } from '../utils/carLocations'
import { getDisplayDailyPrices } from '../utils/promotionDisplay'
import { carDisplayName } from '../utils/carDisplay'
import { IconCalendar, IconCar, IconFuel, IconGear, IconPin, IconUsers } from '../components/home/icons'
import { isMarketingImage, vehiclePhotos } from '../utils/publicCopy'
import SeoHead from '../seo/SeoHead'
import { booking } from '../components/ui/bookingUi'
import { trackSearch } from '../analytics/ga4'
import toast from 'react-hot-toast'
import './carsCatalog.css'

const SORTS = ['recommended', 'price-asc', 'price-desc', 'year']

const Glyph = ({ children }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)

const catalogPhoto = (car, fleet) => {
  const real = vehiclePhotos(car)
  if (real[0]) return real[0]
  const urls = [car?.image, ...(Array.isArray(car?.images) ? car.images : [])]
  const marketing = urls.find((url) => isMarketingImage(url))
  if (!marketing) return ''
  const sharers = fleet.filter((other) => {
    const otherUrls = [other?.image, ...(Array.isArray(other?.images) ? other.images : [])]
    return otherUrls.some((url) => isMarketingImage(url)) && vehiclePhotos(other).length === 0
  })
  if (sharers.length <= 1) return marketing
  const depicted = sharers.find((item) => /sedan|luxury/i.test(String(item.category || '')))
  return depicted && String(depicted._id) === String(car._id) ? marketing : ''
}

const CategoryIcon = ({ name }) => {
  const key = String(name || '').toLowerCase()
  if (key === 'van') {
    return (
      <Glyph>
        <path d="M3 7h11l3 4h4v6h-2" />
        <path d="M3 17h2M3 7v10" />
        <circle cx="7.5" cy="17" r="1.5" />
        <circle cx="17.5" cy="17" r="1.5" />
      </Glyph>
    )
  }
  if (key === 'economy' || key === 'electric') {
    return (
      <Glyph>
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </Glyph>
    )
  }
  if (key === 'luxury' || key === 'sports') {
    return (
      <Glyph>
        <path d="M6 3h12l4 6-10 12L2 9Z" />
        <path d="M11 3 8 9l4 12 4-12-3-6" />
        <path d="M2 9h20" />
      </Glyph>
    )
  }
  return <IconCar size={15} />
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

const dailyPrice = (car) => {
  const prices = car?.displayPromotion ? getDisplayDailyPrices(car) : null
  if (prices) return prices
  const amount = Number(car?.pricePerDay) || 0
  return { original: amount, final: amount, showStrike: false }
}

const SortMenu = ({ value, onChange, label }) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(SORTS.indexOf(value))
  const rootRef = useRef(null)
  const listId = useId()
  const current = t(`cars.sort${value === 'price-asc' ? 'PriceAsc' : value === 'price-desc' ? 'PriceDesc' : value === 'year' ? 'Year' : 'Recommended'}`)

  useEffect(() => {
    if (!open) return undefined
    const close = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  const choose = (sort) => {
    onChange(sort)
    setOpen(false)
  }

  const onKey = (event) => {
    if (event.key === 'Escape') {
      setOpen(false)
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
      setActive((index) => {
        const next = event.key === 'ArrowDown' ? index + 1 : index - 1
        return (next + SORTS.length) % SORTS.length
      })
    }
    if (event.key === 'Enter' && open) {
      event.preventDefault()
      choose(SORTS[active])
    }
  }

  return (
    <div className="fleet-sort" ref={rootRef} onKeyDown={onKey}>
      <button
        type="button"
        className="fleet-sort-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((valueOpen) => !valueOpen)}
      >
        <Glyph>
          <path d="M4 7h16M7 12h10M10 17h4" />
        </Glyph>
        <em>{label}:</em>
        <span>{current}</span>
        <Glyph>
          <path d="m6 9 6 6 6-6" />
        </Glyph>
      </button>
      {open ? (
        <ul className="fleet-sort-menu" id={listId} role="listbox" aria-label={label}>
          {SORTS.map((sort, index) => {
            const text = t(`cars.sort${sort === 'price-asc' ? 'PriceAsc' : sort === 'price-desc' ? 'PriceDesc' : sort === 'year' ? 'Year' : 'Recommended'}`)
            const selected = sort === value
            return (
              <li key={sort}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={selected || index === active ? 'is-active' : ''}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => choose(sort)}
                >
                  <span>{text}</span>
                  {selected ? <Glyph><path d="m5 12 5 5L20 7" /></Glyph> : <span />}
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}

const FleetCard = ({ car, fleet, currency, datesChecked, returnTo }) => {
  const { t } = useI18n()
  const [failed, setFailed] = useState(false)
  const photo = !failed && catalogPhoto(car, fleet)
  const price = dailyPrice(car)
  const name = carDisplayName(car)
  const details = `/car-details/${car._id}`
  const locations = formatLocationsDisplay(car)

  return (
    <article className="fleet-card">
      <Link className="fleet-photo" to={details} state={{ fromCatalog: returnTo }} aria-label={name}>
        {photo ? (
          <img
            src={photo}
            alt=""
            width="640"
            height="400"
            loading="lazy"
            decoding="async"
            onLoad={(event) => {
              const img = event.currentTarget
              if (img.naturalWidth / img.naturalHeight > 1.85) img.classList.add('is-wide')
            }}
            onError={() => setFailed(true)}
          />
        ) : (
          <span className="fleet-photo-empty">
            <IconCar size={28} />
            {t('cars.photoPending')}
          </span>
        )}
        {car.category ? (
          <span className="fleet-badge">
            <CategoryIcon name={car.category} />
            {categoryLabel(t, car.category)}
          </span>
        ) : null}
        {datesChecked ? <span className="fleet-ready">{t('cars.availableForDates')}</span> : null}
      </Link>
      <div className="fleet-body">
        <div className="fleet-heading">
          <div>
            <h2><Link to={details} state={{ fromCatalog: returnTo }}>{name}</Link></h2>
            {car.year ? <p className="fleet-year">{t('cars.model', { year: car.year })}</p> : null}
          </div>
          <p className="fleet-price">
            <span>{t('cars.from')}</span>
            {price.showStrike ? <s>{currency}{price.original}</s> : null}
            <strong>{price.final}<small>{currency}</small></strong>
            <span>{t('carCard.perDay')}</span>
          </p>
        </div>
        <div className="fleet-split" />
        <ul className="fleet-specs">
          {car.seating_capacity ? <li><IconUsers size={15} /><span>{t('carDetails.seats', { count: car.seating_capacity })}</span></li> : null}
          {car.transmission ? <li><IconGear size={15} /><span>{labelFor(t, 'gearbox', car.transmission)}</span></li> : null}
          {car.fuel_type ? <li><IconFuel size={15} /><span>{labelFor(t, 'fuel', car.fuel_type)}</span></li> : null}
        </ul>
        {locations && locations !== '—' ? (
          <p className="fleet-where"><IconPin size={15} /><span>{locations}</span></p>
        ) : null}
        <div className="fleet-actions">
          <Link className="fleet-details" to={details} state={{ fromCatalog: returnTo }}>
            {t('cars.details')}
            <Glyph><path d="M5 12h14M13 6l6 6-6 6" /></Glyph>
          </Link>
          <Link className="fleet-book" to={`${details}#reserve`} state={{ fromCatalog: returnTo }}>
            <IconCalendar size={16} />
            {t('cars.book')}
          </Link>
        </div>
      </div>
    </article>
  )
}

const Cars = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const pickupLocation = searchParams.get('pickupLocation')
  const urlPickupDate = searchParams.get('pickupDate')
  const urlReturnDate = searchParams.get('returnDate')
  const categoryParam = searchParams.get('category') || ''
  const sortParam = SORTS.includes(searchParams.get('sort')) ? searchParams.get('sort') : 'recommended'
  const { t } = useI18n()
  const { cars, carsLoading, carsError, fetchCars, axios, setPickupDate, setReturnDate, currency } = useAppContext()
  const money = (currency || 'MAD').trim()

  const [input, setInput] = useState('')
  const [query, setQuery] = useState('')
  const isSearchData = Boolean(pickupLocation && urlPickupDate && urlReturnDate)
  const [filteredCars, setFilteredCars] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setQuery(input), 160)
    return () => clearTimeout(timer)
  }, [input])

  useEffect(() => {
    if (urlPickupDate) setPickupDate(urlPickupDate.includes('T') ? urlPickupDate : `${urlPickupDate}T10:00`)
    if (urlReturnDate) setReturnDate(urlReturnDate.includes('T') ? urlReturnDate : `${urlReturnDate}T10:00`)
  }, [urlPickupDate, urlReturnDate, setPickupDate, setReturnDate])

  const applyFilter = () => {
    let list = cars
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter((car) =>
        `${car.brand || ''} ${car.model || ''} ${car.category || ''} ${car.transmission || ''}`.toLowerCase().includes(q) ||
        getCarLocations(car).some((loc) => loc.toLowerCase().includes(q))
      )
    }
    setFilteredCars(list)
  }

  const searchCarAvailability = async () => {
    setSearchLoading(true)
    setSearchError(false)
    try {
      const { data } = await axios.post('/api/bookings/check-availability', {
        location: pickupLocation,
        pickupDate: urlPickupDate,
        returnDate: urlReturnDate,
      })
      if (data.success) {
        setFilteredCars(data.availableCars)
        trackSearch({
          location: pickupLocation,
          has_dates: true,
          result_count: (data.availableCars || []).length,
          source: 'availability',
          category: categoryParam || undefined,
        })
      } else {
        setSearchError(true)
        setFilteredCars([])
      }
    } catch {
      setSearchError(true)
      setFilteredCars([])
      toast.error(t('cars.error'))
    } finally {
      setSearchLoading(false)
    }
  }

  useEffect(() => {
    if (isSearchData) searchCarAvailability()
    else if (cars.length) applyFilter()
    else setFilteredCars([])
  }, [isSearchData, pickupLocation, urlPickupDate, urlReturnDate, cars])

  useEffect(() => {
    if (!isSearchData) applyFilter()
  }, [query, cars, isSearchData])

  const categories = useMemo(() => {
    const counts = new Map()
    filteredCars.forEach((car) => {
      const name = car.category || ''
      if (!name) return
      counts.set(name, (counts.get(name) || 0) + 1)
    })
    const known = VEHICLE_CATEGORIES.filter((name) => counts.has(name))
    const extra = [...counts.keys()].filter((name) => !VEHICLE_CATEGORIES.includes(name))
    return [...known, ...extra].map((name) => ({ name, count: counts.get(name) }))
  }, [filteredCars])

  const visible = useMemo(() => {
    let list = filteredCars
    if (categoryParam) {
      list = list.filter((car) => String(car.category || '').toLowerCase() === categoryParam.toLowerCase())
    }
    const priced = (car) => dailyPrice(car).final
    const copy = [...list]
    if (sortParam === 'price-asc') copy.sort((a, b) => priced(a) - priced(b))
    else if (sortParam === 'price-desc') copy.sort((a, b) => priced(b) - priced(a))
    else if (sortParam === 'year') copy.sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0))
    else copy.sort(compareCarsForDisplay)
    return copy
  }, [filteredCars, categoryParam, sortParam])

  const writeParams = (changes) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value)
      else next.delete(key)
    })
    setSearchParams(next, { replace: true })
  }

  const resetFilters = () => {
    setInput('')
    setQuery('')
    writeParams({ category: '', sort: '' })
  }

  const returnTo = `/cars${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
  const loading = (carsLoading || searchLoading) && !filteredCars.length
  const failed = !loading && (carsError || searchError) && !filteredCars.length

  return (
    <div className={`fleet-page ${booking.pageBottom}`}>
      <SeoHead
        title="Véhicules à louer au Maroc"
        description="Parcourez la flotte MOST BENZ CAR : économique, compacte, SUV, automatique. Réservez en ligne au Maroc."
        path="/cars"
      />
      <div className="page-pad page-shell">
        <img className="fleet-headlight" src="/brand/fleet-headlight-soft.webp" alt="" />
        <p className="fleet-crumb">
          <Link to="/">{t('nav.home')}</Link>
          <span aria-hidden="true">/</span>
          <span>{t('nav.cars')}</span>
        </p>
        <header className="fleet-intro">
          <p className="fleet-eyebrow"><span>{t('cars.eyebrow')}</span><i /></p>
          <h1>{t('cars.title')}</h1>
          <p>{t('cars.lead')}</p>
          <div className="fleet-rule" aria-hidden="true" />
        </header>

        {categories.length > 0 ? (
          <div className="fleet-filters" role="group" aria-label={t('cars.categoryLabel')}>
            <button type="button" className={!categoryParam ? 'is-active' : ''} aria-pressed={!categoryParam} onClick={() => writeParams({ category: '' })}>
              <IconCar size={15} />
              <span>{t('cars.allCategories')}</span>
              <span className="fleet-count">({filteredCars.length})</span>
            </button>
            {categories.map((category) => {
              const active = categoryParam.toLowerCase() === category.name.toLowerCase()
              return (
                <button key={category.name} type="button" className={active ? 'is-active' : ''} aria-pressed={active} onClick={() => writeParams({ category: category.name })}>
                  <CategoryIcon name={category.name} />
                  <span>{categoryLabel(t, category.name)}</span>
                  <span className="fleet-count">({category.count})</span>
                </button>
              )
            })}
          </div>
        ) : null}

        <div className="fleet-toolbar">
          <p className="fleet-result">
            {loading ? t('common.loading') : (
              <>
                <strong>{visible.length}</strong>{' '}
                {visible.length === 1 ? t('cars.availableOne') : t('cars.availableMany')}
              </>
            )}
          </p>
          <div className="fleet-tools">
            <label className="fleet-search">
              <Glyph><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Glyph>
              <input
                type="search"
                enterKeyHint="search"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={t('cars.searchPlaceholder')}
                aria-label={t('cars.searchPlaceholder')}
                disabled={isSearchData}
              />
              {input ? (
                <button type="button" aria-label={t('cars.clearSearch')} onClick={() => { setInput(''); setQuery('') }}>
                  <Glyph><path d="M6 6l12 12M18 6 6 18" /></Glyph>
                </button>
              ) : null}
            </label>
            <SortMenu
              value={sortParam}
              label={t('cars.sortBy')}
              onChange={(sort) => writeParams({ sort: sort === 'recommended' ? '' : sort })}
            />
          </div>
        </div>

        {loading ? (
          <div className="fleet-grid" aria-hidden="true">
            {[1, 2, 3].map((item) => (
              <div key={item} className="fleet-skeleton"><span /><span /><span /></div>
            ))}
          </div>
        ) : failed ? (
          <div className="fleet-empty">
            <h2>{t('cars.error')}</h2>
            <div className="fleet-empty-actions">
              <button type="button" className="is-primary" onClick={() => (isSearchData ? searchCarAvailability() : fetchCars())}>{t('cars.retry')}</button>
            </div>
          </div>
        ) : visible.length === 0 ? (
          <div className="fleet-empty">
            <h2>{t('cars.noCars')}</h2>
            <p>{t('cars.emptyLead')}</p>
            <div className="fleet-empty-actions">
              <button type="button" className="is-primary" onClick={resetFilters}>{t('cars.reset')}</button>
              <button type="button" onClick={() => writeParams({ category: '' })}>{t('cars.allCategories')}</button>
            </div>
          </div>
        ) : (
          <ul className="fleet-grid">
            {visible.map((car) => (
              <li key={car._id}>
                <FleetCard car={car} fleet={cars} currency={money} datesChecked={isSearchData} returnTo={returnTo} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default Cars
