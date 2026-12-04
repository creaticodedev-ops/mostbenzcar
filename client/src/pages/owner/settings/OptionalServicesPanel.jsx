import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { getErrorMessage } from '../../../utils/apiError'
import { Field, SettingsCard, settingsUi } from './settingsUi'
import { AdminSelect } from '../../../admin/ui'

const ICONS = ['jawaz', 'baby_seat', 'driver', 'gps', 'shield', 'plus']

const blank = () => ({
  key: '',
  icon: 'plus',
  name: { fr: '', en: '', es: '' },
  description: { fr: '', en: '', es: '' },
  conditions: { fr: '', en: '', es: '' },
  pricingType: 'fixed',
  price: '',
  deposit: '',
  maxQuantity: 1,
  active: true,
  available: true,
  requiresConfirmation: true,
})

const fromServer = (service) => ({
  ...blank(),
  ...service,
  name: { fr: '', en: '', es: '', ...(service.name || {}) },
  description: { fr: '', en: '', es: '', ...(service.description || {}) },
  conditions: { fr: '', en: '', es: '', ...(service.conditions || {}) },
  price: service.price == null ? '' : service.price,
  deposit: service.deposit == null ? '' : service.deposit,
})

const toPayload = (service) => ({
  key: service.key,
  icon: service.icon,
  name: service.name,
  description: service.description,
  conditions: service.conditions,
  pricingType: service.pricingType,
  price: service.price === '' || service.price == null ? null : Number(service.price),
  deposit: service.deposit === '' || service.deposit == null ? null : Number(service.deposit),
  maxQuantity: Number(service.maxQuantity) || 1,
  active: Boolean(service.active),
  available: Boolean(service.available),
  requiresConfirmation: Boolean(service.requiresConfirmation),
})

export default function OptionalServicesPanel({ axios, initial, t, onSaved }) {
  const [rows, setRows] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setRows((Array.isArray(initial) ? initial : []).map(fromServer))
  }, [initial])

  const update = (index, patch) => {
    setRows((current) => current.map((row, i) => (i === index ? { ...row, ...patch } : row)))
  }

  const updateLocale = (index, field, code, value) => {
    setRows((current) => current.map((row, i) => (
      i === index ? { ...row, [field]: { ...row[field], [code]: value } } : row
    )))
  }

  const save = async () => {
    if (rows.some((row) => !row.name.fr && !row.name.en && !row.name.es)) {
      toast.error(t('admin.settings.optionalServicesName'))
      return
    }
    setSaving(true)
    try {
      const { data } = await axios.put('/api/owner/settings', {
        optionalServices: rows.map(toPayload),
      })
      if (!data.success) {
        toast.error(data.message || t('admin.settings.saveError'))
        return
      }
      const saved = data.settings?.optionalServices || []
      setRows(saved.map(fromServer))
      onSaved?.(saved)
      toast.success(t('admin.settings.optionalServicesSaved'))
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <SettingsCard
      className="mt-6"
      title={t('admin.settings.optionalServicesTitle')}
      description={t('admin.settings.optionalServicesHint')}
      action={(
        <button type="button" className={settingsUi.btnSecondary} onClick={() => setRows((rows) => [...rows, blank()])}>
          {t('admin.settings.optionalServicesAdd')}
        </button>
      )}
    >
      <div className="space-y-4">
        {rows.map((row, index) => (
          <article key={`${row.key || 'new'}-${index}`} className="rounded-2xl border border-[var(--admin-border)] p-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Field label={`${t('admin.settings.optionalServicesName')} (FR)`}>
                <input className={settingsUi.input} value={row.name.fr} onChange={(e) => updateLocale(index, 'name', 'fr', e.target.value)} />
              </Field>
              <Field label={`${t('admin.settings.optionalServicesName')} (EN)`}>
                <input className={settingsUi.input} value={row.name.en} onChange={(e) => updateLocale(index, 'name', 'en', e.target.value)} />
              </Field>
              <Field label={`${t('admin.settings.optionalServicesName')} (ES)`}>
                <input className={settingsUi.input} value={row.name.es} onChange={(e) => updateLocale(index, 'name', 'es', e.target.value)} />
              </Field>
              <Field label={t('admin.settings.optionalServicesIcon')}>
                <AdminSelect className={settingsUi.select} value={row.icon} onChange={(e) => update(index, { icon: e.target.value })}>
                  {ICONS.map((icon) => <option key={icon} value={icon}>{icon}</option>)}
                </AdminSelect>
              </Field>
              <Field label={t('admin.settings.optionalServicesPricing')}>
                <AdminSelect className={settingsUi.select} value={row.pricingType} onChange={(e) => update(index, { pricingType: e.target.value })}>
                  <option value="fixed">{t('admin.settings.optionalServicesFixed')}</option>
                  <option value="per_day">{t('admin.settings.optionalServicesPerDay')}</option>
                  <option value="quote">{t('admin.settings.optionalServicesQuote')}</option>
                </AdminSelect>
              </Field>
              <Field label={t('admin.settings.optionalServicesPrice')} hint={t('admin.settings.optionalServicesPriceHint')}>
                <input
                  className={settingsUi.input}
                  inputMode="decimal"
                  value={row.price}
                  onChange={(e) => update(index, { price: e.target.value })}
                />
              </Field>
              <Field label={t('admin.settings.optionalServicesDeposit')} hint={t('admin.settings.optionalServicesDepositHint')}>
                <input
                  className={settingsUi.input}
                  inputMode="decimal"
                  value={row.deposit}
                  onChange={(e) => update(index, { deposit: e.target.value })}
                />
              </Field>
              <Field label={t('admin.settings.optionalServicesMax')}>
                <input
                  className={settingsUi.input}
                  type="number"
                  min="1"
                  max="8"
                  value={row.maxQuantity}
                  onChange={(e) => update(index, { maxQuantity: e.target.value })}
                />
              </Field>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {['fr', 'en', 'es'].map((code) => (
                <Field key={code} label={`${t('admin.settings.optionalServicesDescription')} (${code.toUpperCase()})`}>
                  <textarea
                    className={settingsUi.textarea}
                    value={row.description[code]}
                    onChange={(e) => updateLocale(index, 'description', code, e.target.value)}
                  />
                </Field>
              ))}
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {['fr', 'en', 'es'].map((code) => (
                <Field key={code} label={`${t('admin.settings.optionalServicesConditions')} (${code.toUpperCase()})`}>
                  <textarea
                    className={settingsUi.textarea}
                    value={row.conditions[code]}
                    onChange={(e) => updateLocale(index, 'conditions', code, e.target.value)}
                  />
                </Field>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={row.active} onChange={(e) => update(index, { active: e.target.checked })} />
                {t('admin.settings.optionalServicesActive')}
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={row.available} onChange={(e) => update(index, { available: e.target.checked })} />
                {t('admin.settings.optionalServicesAvailable')}
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={row.requiresConfirmation} onChange={(e) => update(index, { requiresConfirmation: e.target.checked })} />
                {t('admin.settings.optionalServicesConfirm')}
              </label>
              <button
                type="button"
                className={`${settingsUi.btnGhost} ml-auto`}
                onClick={() => setRows((current) => current.filter((_, i) => i !== index))}
              >
                {t('admin.settings.optionalServicesRemove')}
              </button>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-5">
        <button type="button" className={settingsUi.btnPrimary} disabled={saving} onClick={save}>
          {saving ? t('admin.settings.saving') : t('admin.settings.optionalServicesSave')}
        </button>
      </div>
    </SettingsCard>
  )
}
