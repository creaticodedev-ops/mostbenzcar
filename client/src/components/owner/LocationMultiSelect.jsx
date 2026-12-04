import React, { useMemo } from 'react'
import { useI18n } from '../../i18n/I18nContext'

/**
 * Checklist of configured pickup cities. The surrounding form section owns the heading.
 */
const LocationMultiSelect = ({
  cities = [],
  selected = [],
  onChange,
  label,
  required = false,
}) => {
  const { t } = useI18n()
  const selectedSet = useMemo(
    () => new Set(selected.map((city) => String(city).toLowerCase())),
    [selected],
  )
  const allSelected = cities.length > 0 && cities.every((city) => selectedSet.has(city.toLowerCase()))

  const toggleCity = (city) => {
    const key = city.toLowerCase()
    if (selectedSet.has(key)) onChange(selected.filter((item) => item.toLowerCase() !== key))
    else onChange([...selected, city])
  }

  const countLabel = selected.length === 0
    ? t('admin.addCar.locationsNone')
    : selected.length === 1
      ? t('admin.addCar.locationsSelectedOne')
      : t('admin.addCar.locationsSelectedMany', { count: selected.length })

  return (
    <div className="admin-locations">
      {label ? (
        <p className="admin-label">
          {label}
          {required ? <span className="text-[var(--admin-danger)]"> *</span> : null}
        </p>
      ) : null}
      <div className="admin-locations-bar">
        <p className="admin-locations-count">{countLabel}</p>
        {cities.length > 0 ? (
          <button type="button" className="admin-btn admin-btn-ghost admin-locations-toggle" onClick={() => onChange(allSelected ? [] : [...cities])}>
            {allSelected ? t('admin.addCar.deselectAllLocations') : t('admin.addCar.selectAllLocations')}
          </button>
        ) : null}
      </div>
      <div className="admin-locations-list" role="group" aria-label={label || t('admin.addCar.locations')}>
        {cities.length === 0 ? (
          <p className="admin-locations-empty">{t('admin.addCar.locationsEmpty')}</p>
        ) : (
          cities.map((city) => {
            const checked = selectedSet.has(city.toLowerCase())
            return (
              <button
                key={city}
                type="button"
                role="checkbox"
                aria-checked={checked}
                className={`admin-location${checked ? ' is-selected' : ''}`}
                onClick={() => toggleCity(city)}
              >
                <span className="admin-check" aria-hidden="true" />
                <span>{city}</span>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}

export default LocationMultiSelect
