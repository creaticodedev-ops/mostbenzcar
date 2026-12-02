import { useI18n } from '../i18n/I18nContext'
import { BRAND_NAME } from '../constants/brand'
import { buildWaMeUrl } from '../utils/whatsapp'
import { IconCar, IconPin, IconHeadset } from './home/icons'
import { IconGear } from './home/icons'
import './home/homeSections.css'

const ICONS = [IconCar, IconGear, IconPin, IconHeadset]

const WhyChoose = () => {
  const { t, getArray } = useI18n()
  const benefits = getArray('whyChoose.benefits')
  const whatsappUrl = buildWaMeUrl(
    t('whyChoose.whatsappMessage', { brand: BRAND_NAME }),
  )

  return (
    <section className="mbc-block page-pad page-shell">
      <div className="mbc-block-head">
        <p className="mbc-kicker"><span aria-hidden="true" />{BRAND_NAME}</p>
        <h2>{t('whyChoose.title')}</h2>
        <p className="mbc-block-lead">{t('whyChoose.subtitle')}</p>
      </div>

      <div className="mbc-why-grid">
        {benefits.map((item, index) => {
          const Icon = ICONS[index % ICONS.length]
          return (
            <article key={item.title || index} className="mbc-why-item">
              <span className="mbc-why-icon"><Icon size={22} /></span>
              <h3>{item.title}</h3>
              {item.description ? <p>{item.description}</p> : null}
            </article>
          )
        })}
      </div>

      {whatsappUrl ? (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-analytics-source="why_choose"
          className="mbc-text-link"
        >
          {t('whyChoose.cta')}
        </a>
      ) : null}
    </section>
  )
}

export default WhyChoose
