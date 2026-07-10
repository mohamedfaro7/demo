import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../contexts/LangContext'

const ANNOUNCEMENTS = [
  { icon: '🚚', text: { ar: 'شحن مجاني على جميع الطلبات فوق 50$!', en: 'Free shipping on all orders over $50!' } },
  { icon: '🔥', text: { ar: 'عروض حصرية - خصم حتى 40%', en: 'Exclusive deals - Up to 40% off' } },
  { icon: '⭐', text: { ar: 'منتجات جديدة تُضاف يومياً', en: 'New products added daily' } },
  { icon: '🎁', text: { ar: 'هدايا مجانية مع كل طلب', en: 'Free gifts with every order' } },
  { icon: '💰', text: { ar: 'أفضل الأسعار - ضمان استرداد الأموال', en: 'Best prices - Money back guarantee' } },
]

export default function Home() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(true)
  const { t, lang } = useLang()

  const [currentBanner, setCurrentBanner] = useState(0)
  const [currentAnnouncement, setCurrentAnnouncement] = useState(0)

  const nextBanner = useCallback(() => {
    setCurrentBanner((prev) => (prev + 1) % (banners.length || 1))
  }, [banners.length])

  const prevBanner = useCallback(() => {
    setCurrentBanner((prev) => (prev - 1 + (banners.length || 1)) % (banners.length || 1))
  }, [banners.length])

  useEffect(() => {
    const timer = setInterval(nextBanner, 5000)
    return () => clearInterval(timer)
  }, [nextBanner])

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentAnnouncement((prev) => (prev + 1) % ANNOUNCEMENTS.length)
    }, 3000)
    return () => clearInterval(timer)
  }, [])

  const fetchData = useCallback(async () => {
    try {
      const [productsRes, categoriesRes, bannersRes] = await Promise.all([
        fetch('/api/products/all'),
        fetch('/api/categories'),
        fetch('/api/banners')
      ])

      const [productsData, categoriesData, bannersData] = await Promise.all([
        productsRes.json(),
        categoriesRes.json(),
        bannersRes.json()
      ])

      if (productsRes.ok) setProducts(productsData.products || [])
      if (categoriesRes.ok) setCategories(categoriesData.categories || [])
      if (bannersRes.ok) setBanners(bannersData.banners || [])
    } catch (err) {
      console.error('Failed to fetch data:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const formatPrice = (price) => {
    const parts = price.toFixed(2).split('.')
    return { whole: parts[0], decimal: parts[1] }
  }

  const productsByCategory = categories
    .filter(c => c.is_active)
    .map(category => ({
      ...category,
      products: products.filter(p => p.category_id === category.id)
    }))
    .filter(cat => cat.products.length > 0)

  const uncategorizedProducts = products.filter(p => !p.category_id)

  return (
    <div className="home">
      <div className="top-announcement">
        <div className="announcement-rotator">
          {ANNOUNCEMENTS.map((ann, i) => (
            <div
              key={i}
              className={`announcement-slide ${i === currentAnnouncement ? 'active' : ''}`}
            >
              <span className="announcement-icon" aria-hidden="true">{ann.icon}</span>
              <span className="announcement-text">{lang === 'ar' ? ann.text.ar : ann.text.en}</span>
            </div>
          ))}
        </div>
      </div>
      
      {banners.length > 0 && (
        <section className="hero-banner" aria-label="Promotional banners">
          <div className="banner-track">
            {banners.map((banner, index) => (
              <article
                key={banner.id}
                className={`banner-slide ${index === currentBanner ? 'active' : ''} ${banner.image ? 'has-image' : ''}`}
                style={{
                  backgroundColor: banner.bg_color,
                  ...(banner.image ? { backgroundImage: `url(/uploads/${banner.image})` } : {})
                }}
              >
                <div className="banner-overlay" />
                <div className="banner-content">
                  <span className="banner-tag">{t('shopNow')}</span>
                  <h1 className="banner-title">
                    {lang === 'ar' ? banner.title_ar : banner.title_en}
                  </h1>
                  <p className="banner-subtitle">
                    {lang === 'ar' ? banner.subtitle_ar : banner.subtitle_en}
                  </p>
                  {banner.link && (
                    <Link to={banner.link} className="btn-banner">
                      {t('shopNow')}
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
          {banners.length > 1 && (
            <div className="banner-controls">
              <button
                className="banner-btn"
                onClick={prevBanner}
                aria-label={t('previousBanner')}
              >
                ‹
              </button>
              <div className="banner-dots">
                {banners.map((_, index) => (
                  <button
                    key={index}
                    className={`banner-dot ${index === currentBanner ? 'active' : ''}`}
                    onClick={() => setCurrentBanner(index)}
                    aria-label={`${t('banner')} ${index + 1}`}
                  />
                ))}
              </div>
              <button
                className="banner-btn"
                onClick={nextBanner}
                aria-label={t('nextBanner')}
              >
                ›
              </button>
            </div>
          )}
        </section>
      )}

      {productsByCategory.length > 0 && productsByCategory.map((category) => (
        <section key={category.id} className="category-section" aria-labelledby={`cat-heading-${category.id}`}>
          <header className="section-header">
            <h2 id={`cat-heading-${category.id}`} className="section-title">
              <span className="section-icon" aria-hidden="true">{category.icon}</span>
              {lang === 'ar' ? category.name_ar : category.name_en}
            </h2>
            <Link to={`/shop?category=${category.id}`} className="view-all-link">
              {t('viewAll')} <span aria-hidden="true">←</span>
            </Link>
          </header>
          <div className="products-strip" role="list">
            {category.products.map((product) => {
              const price = formatPrice(product.final_price)
              return (
                <article key={product.id} className="product-card" role="listitem">
                  <Link to={`/product/${product.id}`} className="product-link">
                    <div className="product-image-wrapper">
                      {product.image ? (
                        <img
                          src={`/uploads/${product.image}`}
                          alt={lang === 'ar' ? product.name_ar : product.name_en}
                          className="product-image"
                          loading="lazy"
                        />
                      ) : (
                        <div className="product-image-placeholder">
                          <span aria-hidden="true">{category.icon}</span>
                        </div>
                      )}
                      <div className="product-overlay">
                        <span className="overlay-eye" aria-hidden="true">👁</span>
                      </div>
                    </div>
                    <div className="product-content">
                      <h3 className="product-name">
                        {lang === 'ar' ? product.name_ar : product.name_en}
                      </h3>
                      <div className="product-price">
                        <span className="price-whole">
                          <span className="currency">$</span>
                          {price.whole}
                        </span>
                        <span className="price-decimal">{price.decimal}</span>
                      </div>
                      <div className="product-meta">
                        <span className="tax-tag">{t('taxIncluded')}</span>
                        <span className="shipping-tag">{t('freeShipping')}</span>
                      </div>
                    </div>
                  </Link>
                  <div className="product-action">
                    <button
                      className="btn btn-add-cart"
                      aria-label={`${t('addToCart')} ${lang === 'ar' ? product.name_ar : product.name_en}`}
                    >
                      <span className="cart-icon" aria-hidden="true">🛒</span>
                      <span>{t('addToCart')}</span>
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      ))}

      {productsByCategory.length === 0 && uncategorizedProducts.length > 0 && (
        <section className="category-section" aria-labelledby="all-heading">
          <header className="section-header">
            <h2 id="all-heading" className="section-title">
              <span className="section-icon" aria-hidden="true">📦</span>
              {t('featuredProducts')}
            </h2>
            <Link to="/shop" className="view-all-link">{t('viewAll')}</Link>
          </header>

          {loading ? (
            <div className="products-skeleton">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="product-skeleton">
                  <div className="skeleton-image"></div>
                  <div className="skeleton-text"></div>
                  <div className="skeleton-text short"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="products-strip" role="list">
              {uncategorizedProducts.map((product) => {
                const price = formatPrice(product.final_price)
                return (
                  <article key={product.id} className="product-card" role="listitem">
                    <Link to={`/product/${product.id}`} className="product-link">
                      <div className="product-image-wrapper">
                        {product.image ? (
                          <img
                            src={`/uploads/${product.image}`}
                            alt={lang === 'ar' ? product.name_ar : product.name_en}
                            className="product-image"
                            loading="lazy"
                          />
                        ) : (
                          <div className="product-image-placeholder">
                            <span aria-hidden="true">📦</span>
                          </div>
                        )}
                        <div className="product-badge">{t('featured')}</div>
                        <div className="product-overlay">
                          <span className="overlay-eye" aria-hidden="true">👁</span>
                        </div>
                      </div>
                      <div className="product-content">
                        <h3 className="product-name">
                          {lang === 'ar' ? product.name_ar : product.name_en}
                        </h3>
                        <div className="product-price">
                          <span className="price-whole">
                            <span className="currency">$</span>
                            {price.whole}
                          </span>
                          <span className="price-decimal">{price.decimal}</span>
                        </div>
                        <div className="product-meta">
                          <span className="tax-tag">{t('taxIncluded')}</span>
                          <span className="shipping-tag">{t('freeShipping')}</span>
                        </div>
                      </div>
                    </Link>
                    <div className="product-action">
                      <button
                        className="btn btn-add-cart"
                        aria-label={`${t('addToCart')} ${lang === 'ar' ? product.name_ar : product.name_en}`}
                      >
                        <span className="cart-icon" aria-hidden="true">🛒</span>
                        <span>{t('addToCart')}</span>
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      )}

      {productsByCategory.length === 0 && uncategorizedProducts.length === 0 && !loading && (
        <section className="category-section">
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h3>{t('noProductsFound')}</h3>
            <p>{t('noProductsDesc')}</p>
          </div>
        </section>
      )}

      <section className="cta-section" aria-labelledby="cta-heading">
        <div className="cta-content">
          <h2 id="cta-heading" className="cta-title">{t('ctaTitle')}</h2>
          <p className="cta-text">{t('ctaText')}</p>
          <Link to="/shop" className="btn btn-cta">
            {t('shopNow')}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </div>
  )
}
