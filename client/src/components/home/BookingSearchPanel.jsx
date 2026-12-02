import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useAppContext } from '../../context/AppContext'
import { useI18n } from '../../i18n/I18nContext'
import { PUBLIC_MIN_RENTAL_DAYS } from '../../constants/brand'
import { trackSearch } from '../../analytics/ga4'
import { haptic } from '../../utils/haptics'
import { validateRentalDuration } from '../../utils/bookingDuration'
import CitySelect from '../CitySelect'
import DateRangePicker from '../DateRangePicker'
import { IconCar, IconPlane, IconSearch } from './icons'

const BookingSearchPanel = () => {
  const { t } = useI18n()
  const {
    pickupDate,
    setPickupDate,
    returnDate,
    setReturnDate,
    navigate,
    pickupLocations,
    locationsStatus,
  } = useAppContext()
  const [mode, setMode] = useState('rental')
  const [pickupLocation, setPickupLocation] = useState('')
  const [airportId, setAirportId] = useState('')

  const cities = useMemo(
    () => [...new Set(pickupLocations.map((location) => location.city).filter(Boolean))].sort(),
    [pickupLocations],
  )

  const airports = useMemo(
    () => pickupLocations.filter((location) => location.locationType === 'airport' && location.isActive !== false),
    [pickupLocations],
  )

  const airportLabels = useMemo(
    () => airports.map((location) => location.name || location.city),
    [airports],
  )

  const selectedAirport = airports.find((location) => String(location._id) === airportId) || null

  const startISO = typeof pickupDate === 'string' ? pickupDate.slice(0, 10) : ''
  const endISO = typeof returnDate === 'string' ? returnDate.slice(0, 10) : ''

  const airportMessage = locationsStatus === 'loading'
    ? t('hero.airportLoading')
    : locationsStatus === 'error'
      ? t('hero.airportError')
      : airports.length === 0
        ? t('hero.airportEmpty')
        : ''

  const handleSearch = (event) => {
    event.preventDefault()
    const locationName = mode === 'airport'
      ? (selectedAirport?.city || '')
      : pickupLocation

    if (mode === 'airport' && !selectedAirport) {
      toast.error(airportMessage || t('hero.chooseAirport'))
      return
    }
    if (!locationName) {
      toast.error(t('hero.selectLocation'))
      return
    }
    if (!startISO || !endISO) {
      toast.error(t('hero.selectDates'))
      return
    }
    if (endISO < startISO) {
      toast.error(t('hero.invalidRange'))
      return
    }

    const duration = validateRentalDuration(
      `${startISO}T10:00`,
      `${endISO}T10:00`,
      { minRentalDays: PUBLIC_MIN_RENTAL_DAYS },
    )
    if (!duration.ok) {
      toast.error(t('carDetails.minRentalDays', { days: duration.minRentalDays || PUBLIC_MIN_RENTAL_DAYS }))
      return
    }

    trackSearch({
      location: locationName,
      has_dates: true,
      source: mode === 'airport' ? 'hero-airport' : 'hero',
    })
    haptic('success')
    const params = new URLSearchParams({
      pickupLocation: locationName,
      pickupDate: startISO,
      returnDate: endISO,
    })
    if (mode === 'airport' && selectedAirport?._id) {
      params.set('pickupPoint', String(selectedAirport._id))
    }
    navigate(`/cars?${params.toString()}`)
  }

  return (
    <form id="booking-search" className="mbc-panel" onSubmit={handleSearch} aria-label={t('hero.bookingLabel')}>
      <div className="mbc-tabs" role="tablist" aria-label={t('hero.bookingLabel')}>
        <button
          type="button"
          role="tab"
          id="booking-tab-rental"
          aria-selected={mode === 'rental'}
          aria-controls="booking-panel"
          className={`mbc-tab${mode === 'rental' ? ' is-active' : ''}`}
          onClick={() => setMode('rental')}
        >
          <IconCar />
          {t('hero.tabRental')}
        </button>
        <button
          type="button"
          role="tab"
          id="booking-tab-airport"
          aria-selected={mode === 'airport'}
          aria-controls="booking-panel"
          className={`mbc-tab${mode === 'airport' ? ' is-active' : ''}`}
          onClick={() => setMode('airport')}
        >
          <IconPlane />
          {t('hero.tabAirport')}
        </button>
      </div>

      <div id="booking-panel" role="tabpanel" className="mbc-form">
        {mode === 'rental' ? (
          <CitySelect
            variant="field"
            value={pickupLocation}
            onChange={setPickupLocation}
            options={cities}
            label={t('hero.pickupLocation')}
            placeholder={t('hero.chooseCity')}
          />
        ) : (
          <CitySelect
            variant="field"
            value={selectedAirport?.name || ''}
            onChange={(label) => {
              const match = airports.find((location) => (location.name || location.city) === label)
              setAirportId(match?._id ? String(match._id) : '')
            }}
            options={airportLabels}
            label={t('hero.tabAirport')}
            placeholder={t('hero.chooseAirport')}
          />
        )}

        <DateRangePicker
          appearance="hero"
          layout="row"
          variant="split"
          startDate={startISO}
          endDate={endISO}
          minSpanDays={PUBLIC_MIN_RENTAL_DAYS}
          pickupLabel={t('hero.pickupDate')}
          returnLabel={t('hero.dropoffDate')}
          onChange={({ startDate, endDate }) => {
            setPickupDate(startDate)
            setReturnDate(endDate)
          }}
        />

        <button
          type="submit"
          className="mbc-search-btn"
          disabled={mode === 'airport' && (locationsStatus !== 'ready' || airports.length === 0)}
        >
          <IconSearch />
          {t('hero.searchCta')}
        </button>
      </div>

      {mode === 'airport' && airportMessage ? <p className="mbc-note">{airportMessage}</p> : null}
    </form>
  )
}

export default BookingSearchPanel
