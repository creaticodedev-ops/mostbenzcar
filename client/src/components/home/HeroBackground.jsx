const HeroBackground = () => (
  <div className="mbc-hero-bg" aria-hidden="true">
    <img
      src="/brand/airport-1440.webp"
      srcSet="/brand/airport-960.webp 960w, /brand/airport-1440.webp 1440w, /brand/airport-1920.webp 1920w"
      sizes="100vw"
      alt=""
      width="1440"
      height="810"
      fetchPriority="high"
      decoding="async"
    />
    <div className="mbc-hero-shade" />
  </div>
)

export default HeroBackground
