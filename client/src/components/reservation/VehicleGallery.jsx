import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '../../i18n/I18nContext'
import PromotionBadge from '../PromotionBadge'
import { vehiclePhotos } from '../../utils/publicCopy'
import { applyPhotoFit } from '../../utils/photoFit'

const Chevron = ({ back = false }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {back ? <path d="M15 18l-6-6 6-6" /> : <path d="M9 18l6-6-6-6" />}
  </svg>
)

/**
 * Vehicle photo stage: crossfading frames, counter, arrows, filmstrip, swipe and
 * arrow-key navigation. Falls back to a single frame when the car has one photo.
 */
export default function VehicleGallery({ car, currency, alt }) {
  const { t } = useI18n()
  const images = useMemo(() => vehiclePhotos(car), [car])
  const [index, setIndex] = useState(0)
  const [prev, setPrev] = useState(null)
  const [direction, setDirection] = useState(1)
  const [failed, setFailed] = useState(() => new Set())
  const [viewer, setViewer] = useState(false)
  const swipeStart = useRef(null)
  const stripRef = useRef(null)

  const available = useMemo(
    () => images.filter((url) => !failed.has(url)),
    [images, failed],
  )
  const count = available.length
  const multiple = count > 1

  useEffect(() => {
    if (index >= count && count > 0) setIndex(0)
  }, [count, index])

  useEffect(() => {
    setIndex(0)
    setPrev(null)
    setDirection(1)
    setFailed(new Set())
  }, [car?._id])

  const show = useCallback(
    (next, dir) => {
      if (next === index) return
      setDirection(dir)
      setPrev(index)
      setIndex(next)
    },
    [index],
  )

  const go = useCallback(
    (delta) => {
      if (count < 2) return
      show((index + delta + count) % count, delta > 0 ? 1 : -1)
    },
    [count, index, show],
  )

  const markFailed = useCallback((url) => {
    setFailed((p) => (p.has(url) ? p : new Set(p).add(url)))
  }, [])

  // Warm the neighbouring frames so arrow clicks feel instant.
  useEffect(() => {
    if (!multiple) return
    for (const offset of [1, -1]) {
      const img = new Image()
      img.src = available[(index + offset + count) % count]
    }
  }, [available, index, count, multiple])

  useEffect(() => {
    const strip = stripRef.current
    const thumb = strip?.children[index]
    if (!strip || !thumb) return
    const left = thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2
    strip.scrollTo({ left, behavior: 'smooth' })
  }, [index])

  useEffect(() => {
    if (!viewer) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') setViewer(false)
      else if (event.key === 'ArrowRight') go(1)
      else if (event.key === 'ArrowLeft') go(-1)
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [viewer, go])

  const onKeyDown = (event) => {
    if (!multiple) return
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      go(1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      go(-1)
    }
  }

  const onPointerDown = (event) => {
    if (!multiple || event.pointerType === 'mouse') return
    swipeStart.current = { x: event.clientX, y: event.clientY }
  }

  const onPointerUp = (event) => {
    const start = swipeStart.current
    swipeStart.current = null
    if (!start) return
    const dx = event.clientX - start.x
    // Ignore mostly-vertical gestures so page scrolling still wins.
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(event.clientY - start.y)) return
    go(dx < 0 ? 1 : -1)
  }

  const safeIndex = count ? Math.min(index, count - 1) : 0
  const current = available[safeIndex]

  if (!count) {
    return (
      <div className="cd-gallery">
        <div className="cd-stage cd-stage-empty">
          <div className="cd-placeholder">
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 13l2-5a2 2 0 011.8-1.2h10.4A2 2 0 0119 8l2 5" />
              <path strokeLinecap="round" d="M3 13h18v4a1 1 0 01-1 1h-1.2a1.8 1.8 0 01-3.6 0H8.8a1.8 1.8 0 01-3.6 0H4a1 1 0 01-1-1v-4z" />
              <circle cx="7.2" cy="16.2" r="1.1" />
              <circle cx="16.8" cy="16.2" r="1.1" />
            </svg>
            <p>{alt}</p>
            <span>{t('carDetails.galleryEmpty')}</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="cd-gallery">
      <div
        className="cd-stage"
        role={multiple ? 'group' : undefined}
        aria-roledescription={multiple ? 'carousel' : undefined}
        aria-label={multiple ? alt : undefined}
        tabIndex={multiple ? 0 : undefined}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        style={{ '--cd-dir': direction }}
      >
        {prev != null && prev !== index ? (
          <img
            key={`prev-${prev}`}
            src={available[prev] || ''}
            alt=""
            aria-hidden="true"
            className="cd-stage-img is-under"
            draggable={false}
            onLoad={(event) => applyPhotoFit(event.currentTarget)}
          />
        ) : null}
        <img
          key={`${current}-${index}`}
          src={current}
          onError={() => markFailed(current)}
          alt={multiple ? `${alt} — ${safeIndex + 1}/${count}` : alt}
          fetchPriority={safeIndex === 0 ? 'high' : 'auto'}
          loading={index === 0 ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          className={`cd-stage-img${prev != null ? ' is-swap' : ''}`}
          onLoad={(event) => applyPhotoFit(event.currentTarget)}
          onAnimationEnd={() => setPrev(null)}
        />

        {car?.displayPromotion ? (
          <PromotionBadge promotion={car.displayPromotion} currency={currency} />
        ) : null}

        {multiple ? (
          <>
            <button type="button" onClick={() => go(-1)} aria-label={t('carDetails.galleryPrev')} className="cd-side cd-side-prev booking-tap">
              <Chevron back />
            </button>
            <button type="button" onClick={() => go(1)} aria-label={t('carDetails.galleryNext')} className="cd-side cd-side-next booking-tap">
              <Chevron />
            </button>
            <p className="cd-count" aria-live="polite" aria-atomic="true">
              {safeIndex + 1}<span> / {count}</span>
            </p>
          </>
        ) : null}
        <button type="button" className="cd-expand booking-tap" aria-label={t('carDetails.galleryExpand')} onClick={() => setViewer(true)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
            <path strokeLinecap="round" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </svg>
        </button>
      </div>

      {multiple ? (
        <ul ref={stripRef} className="cd-strip">
          {available.map((url, i) => (
            <li key={`${url}-${i}`}>
              <button
                type="button"
                onClick={() => show(i, i > index ? 1 : -1)}
                aria-label={t('carDetails.galleryGoTo', { index: i + 1 })}
                aria-current={i === safeIndex ? 'true' : undefined}
                className={`cd-thumb booking-tap${i === safeIndex ? ' is-active' : ''}`}
              >
                <img
                  src={url}
                  onError={() => markFailed(url)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  onLoad={(event) => applyPhotoFit(event.currentTarget)}
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {viewer ? createPortal(
        <div className="cd-viewer" role="dialog" aria-modal="true" aria-label={alt}>
          <button type="button" className="cd-viewer-close booking-tap" onClick={() => setViewer(false)} aria-label={t('carDetails.galleryClose')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
              <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          {multiple ? (
            <button type="button" className="cd-side cd-side-prev booking-tap" onClick={() => go(-1)} aria-label={t('carDetails.galleryPrev')}>
              <Chevron back />
            </button>
          ) : null}
          <img src={current} alt={alt} />
          {multiple ? (
            <button type="button" className="cd-side cd-side-next booking-tap" onClick={() => go(1)} aria-label={t('carDetails.galleryNext')}>
              <Chevron />
            </button>
          ) : null}
          {multiple ? <p className="cd-count">{safeIndex + 1}<span> / {count}</span></p> : null}
        </div>,
        document.body,
      ) : null}
    </div>
  )
}
