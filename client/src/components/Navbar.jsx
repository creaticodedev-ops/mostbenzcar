import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { menuLinks } from '../assets/assets'
import { BRAND_NAME } from '../constants/brand'
import { NAP } from '../seo/constants'
import { useI18n } from '../i18n/I18nContext'
import { haptic } from '../utils/haptics'
import { buildWaMeUrl, getAgencyWhatsAppDial } from '../utils/whatsapp'
import LanguageSwitcher from './LanguageSwitcher'
import { IconCalendar } from './home/icons'
import './home/mostbenz.css'

const Glyph = ({ children }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)

const NavIcon = ({ name }) => {
  if (name === 'home') {
    return (
      <Glyph>
        <path d="M4 10.5 12 4l8 6.5" />
        <path d="M6.5 9.8V20h11V9.8" />
      </Glyph>
    )
  }
  if (name === 'cars') {
    return (
      <Glyph>
        <path d="M4 14.5h16" />
        <path d="M6 14.5 7.4 9.6A2 2 0 0 1 9.3 8h5.4a2 2 0 0 1 1.9 1.6L18 14.5" />
        <circle cx="7.5" cy="17.2" r="1.4" />
        <circle cx="16.5" cy="17.2" r="1.4" />
      </Glyph>
    )
  }
  if (name === 'book') {
    return (
      <Glyph>
        <rect x="4" y="5.5" width="16" height="14" rx="2" />
        <path d="M8 3.8v3.2M16 3.8v3.2M4 10h16" />
      </Glyph>
    )
  }
  if (name === 'phone') {
    return (
      <Glyph>
        <path d="M8 4.5h2.2l1 2.4-1.4 1a11 11 0 0 0 4.3 4.3l1-1.4 2.4 1V14a1.5 1.5 0 0 1-1.6 1.5A13.5 13.5 0 0 1 6.5 6.1 1.5 1.5 0 0 1 8 4.5Z" />
      </Glyph>
    )
  }
  return (
    <Glyph>
      <path d="M5 13.5V8.8A3.8 3.8 0 0 1 8.8 5h6.4A3.8 3.8 0 0 1 19 8.8v4.7a3.8 3.8 0 0 1-3.8 3.8H11l-3.2 2.2v-2.2H8.8A3.8 3.8 0 0 1 5 13.5Z" />
    </Glyph>
  )
}

const Chevron = () => (
  <svg className="mbc-menu-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const Navbar = () => {
  const { t } = useI18n()
  const location = useLocation()
  const navigate = useNavigate()
  const menuId = useId()
  const toggleRef = useRef(null)
  const panelRef = useRef(null)
  const closeRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [present, setPresent] = useState(false)

  const navLabels = {
    Home: t('nav.home'),
    Cars: t('nav.cars'),
    Contact: t('nav.contact'),
  }

  const phone = NAP.telephone
  const phoneLabel = NAP.telephoneDisplay || phone
  const whatsappDial = getAgencyWhatsAppDial()
  const whatsappHref = whatsappDial ? buildWaMeUrl('', whatsappDial) : ''

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname === path || location.pathname.startsWith(`${path}/`)
  }

  const bookActive = location.hash === '#booking-search'

  const closeMenu = (restoreFocus = true) => {
    setOpen(false)
    if (restoreFocus) {
      window.setTimeout(() => toggleRef.current?.focus(), 0)
    }
  }

  const bookNow = () => {
    haptic('success')
    closeMenu(false)
    if (location.pathname === '/') {
      document.getElementById('booking-search')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    navigate('/#booking-search')
  }

  useEffect(() => {
    setOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (open) {
      setPresent(true)
      return undefined
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setPresent(false)
      return undefined
    }
    const timer = window.setTimeout(() => setPresent(false), 280)
    return () => window.clearTimeout(timer)
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    document.body.classList.add('nav-open')
    const timer = window.setTimeout(() => closeRef.current?.focus(), 40)
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeMenu(true)
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      const items = [...panelRef.current.querySelectorAll('a[href], button:not([disabled])')]
        .filter((el) => el.getClientRects().length > 0)
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      document.body.classList.remove('nav-open')
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  useEffect(() => {
    const media = window.matchMedia('(min-width: 861px)')
    const onChange = () => {
      if (media.matches) setOpen(false)
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const mobileItems = [
    { key: 'home', name: 'Home', path: menuLinks[0]?.path || '/', icon: 'home' },
    { key: 'cars', name: 'Cars', path: menuLinks.find((link) => link.name === 'Cars')?.path || '/cars', icon: 'cars' },
    { key: 'book', name: 'Book', icon: 'book' },
    { key: 'contact', name: 'Contact', path: menuLinks.find((link) => link.name === 'Contact')?.path || '/contact', icon: 'contact' },
  ]

  const menu = present ? (
    <div
      id={menuId}
      ref={panelRef}
      className={`mbc-menu${open ? ' is-open' : ' is-closing'}`}
      role="dialog"
      aria-modal="true"
      aria-label={t('nav.primary')}
    >
      <div className="mbc-menu-bg" aria-hidden="true">
        <img src="/brand/mercedes.webp" alt="" />
      </div>
      <div className="mbc-menu-bar">
        <Link to="/" className="mbc-logo" aria-label={BRAND_NAME} onClick={() => closeMenu(false)}>
          <img src="/brand/logo.webp" alt={BRAND_NAME} width="889" height="325" />
        </Link>
        <div className="mbc-menu-tools">
          <LanguageSwitcher variant="onDark" />
          <button
            ref={closeRef}
            type="button"
            className="mbc-nav-toggle is-open"
            aria-label={t('nav.closeMenu')}
            onClick={() => closeMenu(true)}
          >
            <span className="mbc-burger" />
          </button>
        </div>
      </div>

      <nav className="mbc-menu-nav" aria-label={t('nav.primary')}>
        {mobileItems.map((item) => {
          const active = item.key === 'book' ? bookActive : isActive(item.path)
          const label = item.key === 'book' ? t('nav.bookNow') : (navLabels[item.name] || item.name)
          if (item.key === 'book') {
            return (
              <button
                key={item.key}
                type="button"
                className={`mbc-menu-link${active ? ' is-active' : ''}`}
                onClick={bookNow}
              >
                <span className="mbc-menu-ico"><NavIcon name={item.icon} /></span>
                <span>{label}</span>
                <Chevron />
              </button>
            )
          }
          return (
            <Link
              key={item.key}
              to={item.path}
              className={`mbc-menu-link${active ? ' is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
              onClick={() => closeMenu(false)}
            >
              <span className="mbc-menu-ico"><NavIcon name={item.icon} /></span>
              <span>{label}</span>
              <Chevron />
            </Link>
          )
        })}
      </nav>

      {phone || whatsappHref ? (
        <div className="mbc-menu-contact">
          <p>{t('nav.support')}</p>
          {phone ? (
            <a href={`tel:${phone}`}>
              <NavIcon name="phone" />
              <span>{phoneLabel}</span>
            </a>
          ) : null}
          {whatsappHref ? (
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
              <Glyph>
                <path d="M6.5 18.5 5 21l2.7-1.1A8 8 0 1 0 6.5 18.5Z" />
                <path d="M9.2 9.6c.2-.4.3-.4.6-.4h.5c.2 0 .4 0 .5.4.1.4.5 1.3.5 1.4.1.1 0 .3-.1.4l-.3.4c-.1.1-.2.3 0 .5.3.4.8 1 1.6 1.4.6.3 1 .3 1.2.2.2-.1.7-.6.9-.8.1-.2.3-.1.5-.1h.6c.2 0 .4.1.5.3.1.3.4 1.1.4 1.2 0 .2-.2.7-.6.9-.4.2-1 .4-1.8.2-.9-.2-2-.8-3.1-1.9-1.1-1.1-1.7-2.2-1.9-3.1-.2-.8 0-1.4.2-1.8Z" />
              </Glyph>
              <span>{t('nav.whatsapp')}</span>
            </a>
          ) : null}
        </div>
      ) : null}

      <p className="mbc-menu-tagline">
        {t('nav.taglineLead')} <span>{t('nav.taglineAccent')}</span>
      </p>
    </div>
  ) : null

  return (
    <header className="mbc-nav fixed top-0 inset-x-0 z-40 pt-[env(safe-area-inset-top)]">
      <div className="page-pad page-shell mbc-nav-bar">
        <div className="mbc-nav-start">
          <Link to="/" className="mbc-logo" aria-label={BRAND_NAME}>
            <img src="/brand/logo.webp" alt={BRAND_NAME} width="889" height="325" decoding="async" />
          </Link>

          <nav className="mbc-nav-links" aria-label={t('nav.primary')}>
            {menuLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`mbc-nav-link${isActive(link.path) ? ' is-active' : ''}`}
                aria-current={isActive(link.path) ? 'page' : undefined}
              >
                {navLabels[link.name] || link.name}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mbc-nav-end">
          <span className="mbc-nav-divider" aria-hidden="true" />
          <LanguageSwitcher variant="onDark" />
          <button type="button" className="mbc-book mbc-nav-book" onClick={bookNow}>
            <IconCalendar size={18} />
            <span>{t('nav.bookNow')}</span>
          </button>
          <button
            ref={toggleRef}
            type="button"
            className={`mbc-nav-toggle${open ? ' is-open' : ''}`}
            aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => {
              setOpen((value) => !value)
              haptic('light')
            }}
          >
            <span className="mbc-burger" />
          </button>
        </div>
      </div>
      {menu ? createPortal(menu, document.body) : null}
    </header>
  )
}

export default Navbar
