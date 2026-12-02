import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import { useI18n } from '../i18n/I18nContext'
import { assets } from '../assets/assets'
import { groupCarsByCategory } from '../utils/vehicleCategories'
import { getDisplayDailyPrices } from '../utils/promotionDisplay'
import { cleanBrand } from '../utils/carDisplay'
import {
  IconArrowLeft,
  IconArrowRight,
  IconCalendar,
  IconCar,
  IconFuel,
  IconGear,
  IconPause,
  IconPlay,
  IconUsers,
} from './home/icons'
import './fleetShowcase.css'

const DURATION = 6000
const pad2 = (n) => String(n).padStart(2, '0')

const carImage = (car) => car?.image || car?.images?.[0] || assets.car_image1

const priceOf = (car) => {
  const prices = car?.displayPromotion ? getDisplayDailyPrices(car) : null
  if (prices) return prices
  return { original: Number(car?.pricePerDay) || 0, final: Number(car?.pricePerDay) || 0, showStrike: false }
}

const specText = (t, group, value) => {
  const key = `carDetails.${group}.${value}`
  const label = t(key)
  return !label || label === key ? value : label
}

const useReducedMotion = () => {
  const [reduced, setReduced] = useState(() => (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ))
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mq.matches)
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  return reduced
}

const FleetShowcase = () => {
  const navigate = useNavigate()
  const { cars, carsLoading } = useAppContext()
  const { t } = useI18n()
  const reduced = useReducedMotion()
  const currency = (import.meta.env.VITE_CURRENCY || 'MAD').trim()

  const groups = useMemo(
    () => groupCarsByCategory((cars || []).filter((car) => car?._id)),
    [cars],
  )
  const all = useMemo(() => groups.flatMap((group) => group.cars), [groups])

  const [category, setCategory] = useState('')
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [held, setHeld] = useState(false)
  const remainRef = useRef(DURATION)
  const navRef = useRef(0)
  const dragRef = useRef(null)
  const sectionRef = useRef(null)

  const list = category
    ? (groups.find((group) => group.category === category)?.cars || [])
    : all
  const listKey = list.map((car) => car._id).join('|')
  const count = list.length
  const safeIndex = count ? ((index % count) + count) % count : 0
  const active = list[safeIndex]
  const previous = count > 1 ? list[(safeIndex - 1 + count) % count] : null
  const next = count > 1 ? list[(safeIndex + 1) % count] : null
  const playing = count > 1 && !paused && !held && !reduced

  useEffect(() => {
    setIndex(0)
    remainRef.current = DURATION
  }, [listKey])

  useEffect(() => {
    if (!playing) return undefined
    let settled = false
    const token = navRef.current
    const wait = remainRef.current
    const start = performance.now()
    const timer = window.setTimeout(() => {
      settled = true
      remainRef.current = DURATION
      setIndex((value) => value + 1)
    }, wait)
    return () => {
      window.clearTimeout(timer)
      if (!settled && token === navRef.current) {
        remainRef.current = Math.max(160, wait - (performance.now() - start))
      }
    }
  }, [playing, safeIndex, listKey])

  const go = (direction) => {
    if (count < 2) return
    navRef.current += 1
    remainRef.current = DURATION
    setIndex((value) => value + direction)
  }

  const selectCategory = (name) => {
    setCategory(name)
    setIndex(0)
    remainRef.current = DURATION
  }

  const openCar = (car) => {
    if (!car?._id) return
    navigate(`/car-details/${car._id}`)
    window.scrollTo(0, 0)
  }

  const onKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      go(-1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      go(1)
    }
  }

  const onPointerDown = (event) => {
    if (event.target.closest('button, a')) return
    dragRef.current = event.clientX
    setHeld(true)
  }

  const onPointerUp = (event) => {
    const start = dragRef.current
    dragRef.current = null
    setHeld(false)
    if (start == null) return
    const delta = event.clientX - start
    if (delta > 48) go(-1)
    else if (delta < -48) go(1)
  }

  const price = active ? priceOf(active) : null

  return (
    <section
      ref={sectionRef}
      className="fleet"
      aria-roledescription="carousel"
      aria-labelledby="fleet-title"
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocusCapture={() => setHeld(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHeld(false)
      }}
    >
      <div className="page-pad page-shell">
        <header className="fleet-head">
          <div>
            <p className="fleet-kicker"><span aria-hidden="true" />{t('featured.eyebrow')}</p>
            <h2 id="fleet-title">{t('featured.title')}</h2>
            <p className="fleet-lead">{t('featured.subtitle')}</p>
          </div>
          {count > 0 ? (
            <div className="fleet-nav">
              <button type="button" className="fleet-arrow" onClick={() => go(-1)} disabled={count < 2} aria-label={t('featured.prev')}>
                <IconArrowLeft size={18} />
              </button>
              <button type="button" className="fleet-arrow is-next" onClick={() => go(1)} disabled={count < 2} aria-label={t('featured.next')}>
                <IconArrowRight size={18} />
              </button>
              <div className="fleet-count">
                <p aria-live="polite">
                  <span>{pad2(safeIndex + 1)}</span>
                  <span> / {pad2(count)}</span>
                </p>
                <span className="sr-only">{t('featured.slideLabel', { current: safeIndex + 1, total: count })}</span>
                <i key={`${listKey}-${safeIndex}`} className={`fleet-progress${playing ? ' is-running' : ''}`} aria-hidden="true" />
                <button
                  type="button"
                  className="fleet-pause"
                  aria-pressed={paused}
                  onClick={() => setPaused((value) => !value)}
                >
                  {paused ? <IconPlay size={14} /> : <IconPause size={14} />}
                  <span>{paused ? t('featured.play') : t('featured.pause')}</span>
                </button>
              </div>
            </div>
          ) : null}
        </header>

        {!active ? (
          carsLoading ? <div className="fleet-skeleton" aria-hidden="true" /> : <p className="fleet-empty">{t('cars.noCars')}</p>
        ) : (
          <div
            className="fleet-stage"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => {
              dragRef.current = null
              setHeld(false)
            }}
          >
            {previous ? (
              <button type="button" className="fleet-peek is-prev" onClick={() => go(-1)} aria-label={t('featured.prev')}>
                <img src={carImage(previous)} alt="" />
              </button>
            ) : <span className="fleet-peek is-empty" aria-hidden="true" />}

            <article className="fleet-card" key={active._id}>
              <div className="fleet-copy">
                <p className="fleet-brand">
                  <IconCar size={16} />
                  <span>{cleanBrand(active.brand) || active.category}</span>
                </p>
                <h3>{active.model || cleanBrand(active.brand)}</h3>
                <ul className="fleet-meta">
                  {active.category ? <li><IconCar size={15} /><span>{active.category}</span></li> : null}
                  {active.year ? <li><IconCalendar size={15} /><span>{active.year}</span></li> : null}
                </ul>
                <ul className="fleet-specs">
                  {active.seating_capacity ? (
                    <li><IconUsers size={16} /><span>{t('carDetails.seats', { count: active.seating_capacity })}</span></li>
                  ) : null}
                  {active.transmission ? (
                    <li><IconGear size={16} /><span>{specText(t, 'gearbox', active.transmission)}</span></li>
                  ) : null}
                  {active.fuel_type ? (
                    <li><IconFuel size={16} /><span>{specText(t, 'fuel', active.fuel_type)}</span></li>
                  ) : null}
                </ul>
                <p className="fleet-price">
                  {price.showStrike ? <s>{currency} {price.original}</s> : null}
                  <span className="fleet-price-cur">{currency}</span>
                  <strong>{price.final}</strong>
                  <span className="fleet-price-unit">{t('carCard.perDay')}</span>
                </p>
                <button type="button" className="fleet-book" onClick={() => openCar(active)}>
                  {t('carDetails.bookingHeadline')}
                  <IconArrowRight size={16} />
                </button>
              </div>
              <button
                type="button"
                className="fleet-photo"
                onClick={() => openCar(active)}
                aria-label={`${t('featured.viewDetails')} — ${cleanBrand(active.brand)} ${active.model || ''}`.trim()}
              >
                <img
                  src={carImage(active)}
                  alt=""
                  width="960"
                  height="480"
                  draggable="false"
                  onError={(event) => { event.currentTarget.src = assets.car_image1 }}
                />
              </button>
            </article>

            {next ? (
              <button type="button" className="fleet-peek is-next" onClick={() => go(1)} aria-label={t('featured.next')}>
                <img src={carImage(next)} alt="" />
              </button>
            ) : <span className="fleet-peek is-empty" aria-hidden="true" />}
          </div>
        )}

        {groups.length > 0 ? (
          <div className="fleet-filters" role="group" aria-label={t('cars.categoryLabel')}>
            <button type="button" aria-pressed={category === ''} className={category === '' ? 'is-active' : ''} onClick={() => selectCategory('')}>
              <IconCar size={16} />
              <span>{t('featured.all')}</span>
              <span className="fleet-filter-count">{all.length}</span>
            </button>
            {groups.map((group) => (
              <button
                key={group.category}
                type="button"
                aria-pressed={category === group.category}
                className={category === group.category ? 'is-active' : ''}
                onClick={() => selectCategory(group.category)}
              >
                <IconCar size={16} />
                <span>{group.category}</span>
                <span className="fleet-filter-count">{group.cars.length}</span>
              </button>
            ))}
          </div>
        ) : null}

        <div className="fleet-foot">
          <button type="button" className="fleet-more" onClick={() => { navigate('/cars'); window.scrollTo(0, 0) }}>
            {t('featured.exploreAll')}
            <IconArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  )
}

export default FleetShowcase
