import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { menuLinks } from '../assets/assets'
import { BRAND_NAME } from '../constants/brand'
import { useI18n } from '../i18n/I18nContext'
import { haptic } from '../utils/haptics'
import LanguageSwitcher from './LanguageSwitcher'
import { IconCalendar } from './home/icons'
import './home/mostbenz.css'

const Navbar = () => {
  const { t } = useI18n()
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const navLabels = {
    Home: t('nav.home'),
    Cars: t('nav.cars'),
    Contact: t('nav.contact'),
  }

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname === path || location.pathname.startsWith(`${path}/`)
  }

  const bookNow = () => {
    haptic('success')
    setOpen(false)
    if (location.pathname === '/') {
      document.getElementById('booking-search')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    navigate('/#booking-search')
  }

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!open) return undefined
    document.body.classList.add('nav-open')
    return () => document.body.classList.remove('nav-open')
  }, [open])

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
            type="button"
            className={`mbc-nav-toggle${open ? ' is-open' : ''}`}
            aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={open}
            onClick={() => {
              setOpen((value) => !value)
              haptic('light')
            }}
          >
            <span className="mbc-burger" />
          </button>
        </div>
      </div>

      {open ? (
        <div className="page-pad page-shell mbc-drawer">
          {menuLinks.map((link) => (
            <Link key={link.path} to={link.path} onClick={() => setOpen(false)}>
              {navLabels[link.name] || link.name}
            </Link>
          ))}
          <button type="button" className="mbc-book" onClick={bookNow}>
            <IconCalendar />
            {t('nav.bookNow')}
          </button>
        </div>
      ) : null}
    </header>
  )
}

export default Navbar
