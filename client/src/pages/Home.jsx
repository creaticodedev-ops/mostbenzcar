import React, { lazy, Suspense } from 'react'
import Hero from '../components/Hero'
import SeoHead from '../seo/SeoHead'
import { localBusinessJsonLd, organizationJsonLd, websiteJsonLd } from '../seo/jsonLd'

const FleetShowcase = lazy(() => import('../components/FleetShowcase'))
const VehicleCatalog = lazy(() => import('../components/VehicleCatalog'))
const Testimonial = lazy(() => import('../components/Testimonial'))
const WhyChoose = lazy(() => import('../components/WhyChoose'))
const SeoHomeModule = lazy(() => import('../components/SeoHomeModule'))

/** Sections after reviews stay in the codebase and can be shown again by setting this to true. */
const SHOW_SECTIONS_AFTER_REVIEWS = false

const FeaturedFallback = () => (
  <div className="min-h-[8rem] w-full md:min-h-[12rem]" aria-hidden />
)

const SectionFallback = () => (
  <div className="min-h-[5rem] w-full md:min-h-[12rem]" aria-hidden />
)

const Home = () => {
  return (
    <>
      <SeoHead
        title="Car Rental in Morocco | MOST BENZ CAR"
        description="MOST BENZ CAR — a reliable, flexible and premium car rental service across Morocco. Search available vehicles and book online."
        path="/"
        jsonLd={[organizationJsonLd(), websiteJsonLd(), localBusinessJsonLd()]}
      />
      <Hero />
      <Suspense fallback={<FeaturedFallback />}>
        <FleetShowcase />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <VehicleCatalog />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <Testimonial />
      </Suspense>
      {SHOW_SECTIONS_AFTER_REVIEWS ? (
        <>
          <Suspense fallback={<SectionFallback />}>
            <WhyChoose />
          </Suspense>
          <Suspense fallback={<SectionFallback />}>
            <SeoHomeModule />
          </Suspense>
        </>
      ) : null}
    </>
  )
}

export default Home
