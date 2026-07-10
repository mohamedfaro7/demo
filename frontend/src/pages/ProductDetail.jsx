import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useLang } from '../contexts/LangContext'

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { t, lang } = useLang()

  useEffect(() => {
    fetchProduct()
  }, [id])

  const fetchProduct = async () => {
    try {
      const res = await fetch(`/api/products/${id}`)
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error)
      }

      setProduct(data.product)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="product-detail">
        <div className="products-skeleton">
          <div className="product-skeleton">
            <div className="skeleton-image"></div>
            <div className="skeleton-text"></div>
            <div className="skeleton-text short"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="product-detail">
        <div className="empty-state">
          <div className="empty-icon">⚠️</div>
          <h3>{error}</h3>
          <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem', display: 'inline-flex' }}>
            {t('backToHome')}
          </Link>
        </div>
      </div>
    )
  }

  const price = product.price.toFixed(2)
  const taxAmount = (product.price * product.tax_rate / 100).toFixed(2)
  const total = product.final_price.toFixed(2)

  return (
    <div className="product-detail">
      <nav className="breadcrumb">
        <Link to="/">{t('home')}</Link>
        <span className="breadcrumb-separator">/</span>
        <span>{lang === 'ar' ? product.name_ar : product.name_en}</span>
      </nav>

      <div className="product-detail-grid">
        <div className="product-gallery">
          <div className="main-image">
            {product.image ? (
              <img
                src={`/uploads/${product.image}`}
                alt={lang === 'ar' ? product.name_ar : product.name_en}
              />
            ) : (
              <div className="product-image-placeholder" style={{ height: '100%', fontSize: '4rem' }}>
                <span aria-hidden="true">📦</span>
              </div>
            )}
          </div>
        </div>

        <div className="product-info">
          <h1>{lang === 'ar' ? product.name_ar : product.name_en}</h1>

          <div className="product-rating-large">
            <span className="stars-large" aria-hidden="true">★★★★★</span>
            <span className="review-count-large">(128) {t('viewDetails')}</span>
          </div>

          <div className="price-display">
            <div className="price-main">
              <span className="price-currency">$</span>
              <span className="price-amount">{product.final_price.toFixed(0)}</span>
              <span className="price-decimals">.{product.final_price.toFixed(2).split('.')[1]}</span>
            </div>
            <span className="price-save">{t('freeShipping')}</span>
          </div>

          <p className="tax-note">{t('taxLabel')}: ${taxAmount}</p>

          <div className="product-description">
            <h3>{t('productDetails')}</h3>
            <p>{lang === 'ar' ? product.description_ar : product.description_en}</p>
          </div>

          <div className="product-meta-info">
            <div className="meta-item">
              <strong>{t('priceLabel')}</strong>
              <span>${price}</span>
            </div>
            <div className="meta-item">
              <strong>{t('taxLabel')}</strong>
              <span>${taxAmount}</span>
            </div>
            <div className="meta-item">
              <strong>{t('totalLabel')}</strong>
              <span style={{ fontWeight: 700, color: 'var(--danger)', fontSize: '1.1rem' }}>${total}</span>
            </div>
          </div>

          <div className="product-actions">
            <button className="btn-primary">
              <span aria-hidden="true">🛒</span>
              {t('addToCart')}
            </button>
            <Link to="/" className="btn-secondary">
              {t('backToHome')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
