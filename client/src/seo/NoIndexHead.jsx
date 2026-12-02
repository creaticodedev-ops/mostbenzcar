import SeoHead from './SeoHead'

/** Apply noindex on private booking flows. */
const NoIndexHead = ({ title = 'MOST BENZ CAR' }) => (
  <SeoHead
    title={title}
    description="Espace privé MOST BENZ CAR"
    path="/"
    noindex
    lang="fr"
  />
)

export default NoIndexHead
