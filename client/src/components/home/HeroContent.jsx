import { useI18n } from '../../i18n/I18nContext'
import { IconPin, IconPlane, IconShield } from './icons'

const HeroContent = () => {
  const { t } = useI18n()

  const items = [
    { icon: <IconPlane />, title: t('hero.trustAirport'), hint: t('hero.trustAirportHint') },
    { icon: <IconShield />, title: t('hero.trustAssist'), hint: '' },
    { icon: <IconPin />, title: t('hero.trustCoverage'), hint: '' },
  ]

  return (
    <div className="mbc-copy">
      <p className="mbc-eyebrow">
        {t('hero.eyebrow')}
        <span className="mbc-eyebrow-line" aria-hidden="true" />
      </p>
      <h1 id="hero-title" className="mbc-title">
        {t('hero.titleLead')}
        <br />
        {t('hero.titleIn')} <em className="mbc-title-accent">{t('hero.titlePlace')}</em>
      </h1>
      <p className="mbc-lead">{t('hero.lead')}</p>
      <ul className="mbc-trust">
        {items.map((item) => (
          <li key={item.title}>
            <span className="mbc-trust-icon">{item.icon}</span>
            <span className="mbc-trust-copy">
              <strong>{item.title}</strong>
              {item.hint ? <span>{item.hint}</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default HeroContent
