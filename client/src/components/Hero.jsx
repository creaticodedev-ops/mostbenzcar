import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import HeroBackground from './home/HeroBackground'
import HeroVehicle from './home/HeroVehicle'
import HeroContent from './home/HeroContent'
import BookingSearchPanel from './home/BookingSearchPanel'
import BenefitsStrip from './home/BenefitsStrip'
import './home/mostbenz.css'

const Hero = () => {
  const { hash } = useLocation()

  useEffect(() => {
    if (hash !== '#booking-search') return
    document.getElementById('booking-search')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [hash])

  return (
    <div className="mbc-home">
      <section className="mbc-hero" aria-labelledby="hero-title">
        <HeroBackground />
        <div className="mbc-hero-layout page-pad page-shell">
          <HeroContent />
          <HeroVehicle />
        </div>
      </section>
      <div className="mbc-sheet">
        <div className="page-pad page-shell">
          <BookingSearchPanel />
          <BenefitsStrip />
        </div>
      </div>
    </div>
  )
}

export default Hero
