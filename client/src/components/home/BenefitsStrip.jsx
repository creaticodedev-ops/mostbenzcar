import { useI18n } from '../../i18n/I18nContext'
import { IconBadge, IconFleet, IconHeadset, IconTag } from './icons'

const BenefitsStrip = () => {
  const { t } = useI18n()
  const items = [
    { icon: <IconFleet />, label: t('hero.benefitFleet') },
    { icon: <IconTag />, label: t('hero.benefitRates') },
    { icon: <IconBadge />, label: t('hero.benefitQuality') },
    { icon: <IconHeadset />, label: t('hero.benefitSupport') },
  ]

  return (
    <ul className="mbc-benefits">
      {items.map((item) => (
        <li key={item.label} className="mbc-benefit">
          <span className="mbc-benefit-icon">{item.icon}</span>
          <p>{item.label}</p>
        </li>
      ))}
    </ul>
  )
}

export default BenefitsStrip
