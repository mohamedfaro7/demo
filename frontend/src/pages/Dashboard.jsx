import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useLang } from '../contexts/LangContext'

const TAX_RATE = 20

export default function Dashboard() {
  const { token, user } = useAuth()
  const { t, lang } = useLang()

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [categoriesLoading, setCategoriesLoading] = useState(true)

  const [nameAr, setNameAr] = useState('')
  const [nameEn, setNameEn] = useState('')
  const [descAr, setDescAr] = useState('')
  const [descEn, setDescEn] = useState('')
  const [price, setPrice] = useState('')
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [productCategoryId, setProductCategoryId] = useState('')

  const [catNameAr, setCatNameAr] = useState('')
  const [catNameEn, setCatNameEn] = useState('')
  const [catIcon, setCatIcon] = useState('📦')
  const [catSortOrder, setCatSortOrder] = useState(0)
  const [catSubmitting, setCatSubmitting] = useState(false)
  const [catError, setCatError] = useState('')
  const [editingCategoryId, setEditingCategoryId] = useState(null)

  const [banners, setBanners] = useState([])
  const [bannersLoading, setBannersLoading] = useState(true)
  const [banTitleAr, setBanTitleAr] = useState('')
  const [banTitleEn, setBanTitleEn] = useState('')
  const [banSubtitleAr, setBanSubtitleAr] = useState('')
  const [banSubtitleEn, setBanSubtitleEn] = useState('')
  const [banBgColor, setBanBgColor] = useState('#1a1a2e')
  const [banLink, setBanLink] = useState('')
  const [banSortOrder, setBanSortOrder] = useState(0)
  const [banImage, setBanImage] = useState(null)
  const [banImagePreview, setBanImagePreview] = useState(null)
  const [banSubmitting, setBanSubmitting] = useState(false)
  const [banError, setBanError] = useState('')
  const [editingBannerId, setEditingBannerId] = useState(null)

  const [activeTab, setActiveTab] = useState('products')

  const parsedPrice = parseFloat(price) || 0
  const taxAmount = (parsedPrice * TAX_RATE / 100)
  const finalPrice = parsedPrice + taxAmount

  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/products', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      if (res.ok) {
        setProducts(data.products)
      }
    } catch (err) {
      console.error('Failed to fetch products:', err)
    } finally {
      setLoading(false)
    }
  }, [token])

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch('/api/categories/all', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      if (res.ok) {
        setCategories(data.categories)
      }
    } catch (err) {
      console.error('Failed to fetch categories:', err)
    } finally {
      setCategoriesLoading(false)
    }
  }, [token])

  const fetchBanners = useCallback(async () => {
    try {
      const res = await fetch('/api/banners/all', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      if (res.ok) {
        setBanners(data.banners)
      }
    } catch (err) {
      console.error('Failed to fetch banners:', err)
    } finally {
      setBannersLoading(false)
    }
  }, [token])

  useEffect(() => {
    fetchProducts()
    fetchCategories()
    fetchBanners()
  }, [fetchProducts, fetchCategories, fetchBanners])

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImage(file)
      const reader = new FileReader()
      reader.onloadend = () => setImagePreview(reader.result)
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const formData = new FormData()
      formData.append('name_ar', nameAr)
      formData.append('name_en', nameEn)
      formData.append('description_ar', descAr)
      formData.append('description_en', descEn)
      formData.append('price', price)
      if (productCategoryId) {
        formData.append('category_id', productCategoryId)
      }
      if (image) {
        formData.append('image', image)
      }

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error)
      }

      setProducts((prev) => [data.product, ...prev])
      setNameAr('')
      setNameEn('')
      setDescAr('')
      setDescEn('')
      setPrice('')
      setProductCategoryId('')
      setImage(null)
      setImagePreview(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm(t('confirmDelete'))) return

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== id))
      }
    } catch (err) {
      console.error('Failed to delete product:', err)
    }
  }

  const handleCategorySubmit = async (e) => {
    e.preventDefault()
    setCatError('')
    setCatSubmitting(true)

    try {
      const url = editingCategoryId ? `/api/categories/${editingCategoryId}` : '/api/categories'
      const method = editingCategoryId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name_ar: catNameAr,
          name_en: catNameEn,
          icon: catIcon || '📦',
          sort_order: catSortOrder || 0,
          is_active: 1
        })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error)
      }

      fetchCategories()
      setCatNameAr('')
      setCatNameEn('')
      setCatIcon('📦')
      setCatSortOrder(0)
      setEditingCategoryId(null)
    } catch (err) {
      setCatError(err.message)
    } finally {
      setCatSubmitting(false)
    }
  }

  const handleEditCategory = (category) => {
    setCatNameAr(category.name_ar)
    setCatNameEn(category.name_en)
    setCatIcon(category.icon)
    setCatSortOrder(category.sort_order)
    setEditingCategoryId(category.id)
    setActiveTab('categories')
  }

  const handleDeleteCategory = async (id) => {
    if (!confirm(t('confirmDeleteCategory'))) return

    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        fetchCategories()
      }
    } catch (err) {
      console.error('Failed to delete category:', err)
    }
  }

  const cancelEditCategory = () => {
    setCatNameAr('')
    setCatNameEn('')
    setCatIcon('📦')
    setCatSortOrder(0)
    setEditingCategoryId(null)
  }

  const handleBanImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setBanImage(file)
      const reader = new FileReader()
      reader.onloadend = () => setBanImagePreview(reader.result)
      reader.readAsDataURL(file)
    }
  }

  const handleBannerSubmit = async (e) => {
    e.preventDefault()
    setBanError('')
    setBanSubmitting(true)

    try {
      const formData = new FormData()
      formData.append('title_ar', banTitleAr)
      formData.append('title_en', banTitleEn)
      formData.append('subtitle_ar', banSubtitleAr)
      formData.append('subtitle_en', banSubtitleEn)
      formData.append('bg_color', banBgColor)
      formData.append('link', banLink)
      formData.append('sort_order', banSortOrder)
      if (banImage) {
        formData.append('image', banImage)
      }

      const url = editingBannerId ? `/api/banners/${editingBannerId}` : '/api/banners'
      const method = editingBannerId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error)
      }

      fetchBanners()
      setBanTitleAr('')
      setBanTitleEn('')
      setBanSubtitleAr('')
      setBanSubtitleEn('')
      setBanBgColor('#1a1a2e')
      setBanLink('')
      setBanSortOrder(0)
      setBanImage(null)
      setBanImagePreview(null)
      setEditingBannerId(null)
    } catch (err) {
      setBanError(err.message)
    } finally {
      setBanSubmitting(false)
    }
  }

  const handleEditBanner = (banner) => {
    setBanTitleAr(banner.title_ar)
    setBanTitleEn(banner.title_en)
    setBanSubtitleAr(banner.subtitle_ar)
    setBanSubtitleEn(banner.subtitle_en)
    setBanBgColor(banner.bg_color)
    setBanLink(banner.link)
    setBanSortOrder(banner.sort_order)
    setEditingBannerId(banner.id)
    setActiveTab('banners')
  }

  const handleDeleteBanner = async (id) => {
    if (!confirm(t('confirmDelete'))) return

    try {
      const res = await fetch(`/api/banners/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        fetchBanners()
      }
    } catch (err) {
      console.error('Failed to delete banner:', err)
    }
  }

  const cancelEditBanner = () => {
    setBanTitleAr('')
    setBanTitleEn('')
    setBanSubtitleAr('')
    setBanSubtitleEn('')
    setBanBgColor('#1a1a2e')
    setBanLink('')
    setBanSortOrder(0)
    setBanImage(null)
    setBanImagePreview(null)
    setEditingBannerId(null)
  }

  const icons = ['📦', '💻', '👕', '🏠', '📚', '⚽', '✨', '🎮', '👟', '🕶️', '🎧', '📱', '⌚', '💄', '🧸', '🛋️', '🍳', '🚗', '🎨', '🎭']

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <div>
            <h1 className="page-title">{t('welcome')}, {user?.name}</h1>
            <p className="page-subtitle">{t('dashboardSubtitle')}</p>
          </div>
          <div className="user-badge">
            <span className="badge-role">{user?.role || 'admin'}</span>
          </div>
        </div>
      </header>

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon products-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
              <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">{t('products')}</span>
            <span className="stat-value">{products.length}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon categories-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="20" x2="18" y2="10"></line>
              <line x1="12" y1="20" x2="12" y2="4"></line>
              <line x1="6" y1="20" x2="6" y2="14"></line>
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">{t('categories')}</span>
            <span className="stat-value">{categories.filter(c => c.is_active).length}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon tax-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">{t('taxLabel')}</span>
            <span className="stat-value accent">{TAX_RATE}%</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon categories-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <circle cx="8.5" cy="8.5" r="1.5"></circle>
              <polyline points="21 15 16 10 5 21"></polyline>
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">{t('banners')}</span>
            <span className="stat-value">{banners.filter(b => b.is_active).length}</span>
          </div>
        </div>
      </div>

      <div className="dashboard-tabs">
        <button
          className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="tab-icon">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
            <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
            <line x1="12" y1="22.08" x2="12" y2="12"></line>
          </svg>
          <span>{t('products')}</span>
          <span className="tab-count">{products.length}</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="tab-icon">
            <line x1="18" y1="20" x2="18" y2="10"></line>
            <line x1="12" y1="20" x2="12" y2="4"></line>
            <line x1="6" y1="20" x2="6" y2="14"></line>
          </svg>
          <span>{t('categories')}</span>
          <span className="tab-count">{categories.filter(c => c.is_active).length}</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'banners' ? 'active' : ''}`}
          onClick={() => setActiveTab('banners')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="tab-icon">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <circle cx="8.5" cy="8.5" r="1.5"></circle>
            <polyline points="21 15 16 10 5 21"></polyline>
          </svg>
          <span>{t('banners')}</span>
          <span className="tab-count">{banners.filter(b => b.is_active).length}</span>
        </button>
      </div>

      {activeTab === 'products' && (
        <section className="dashboard-section" aria-labelledby="products-heading">
          <div className="section-header">
            <h2 id="products-heading" className="section-title">{t('addProduct')}</h2>
          </div>

          <div className="form-card">
            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="product-form">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">{t('productNameAr')} <span className="required">*</span></label>
                  <input
                    type="text"
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    required
                    dir="rtl"
                    placeholder="اسم المنتج"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('productNameEn')} <span className="required">*</span></label>
                  <input
                    type="text"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    required
                    dir="ltr"
                    placeholder="Product name"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('descriptionAr')}</label>
                  <textarea
                    value={descAr}
                    onChange={(e) => setDescAr(e.target.value)}
                    dir="rtl"
                    placeholder="وصف المنتج..."
                    rows={3}
                    className="form-textarea"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('descriptionEn')}</label>
                  <textarea
                    value={descEn}
                    onChange={(e) => setDescEn(e.target.value)}
                    dir="ltr"
                    placeholder="Product description..."
                    rows={3}
                    className="form-textarea"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('price')} <span className="required">*</span></label>
                  <div className="input-with-symbol">
                    <span className="input-symbol">$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                      placeholder="0.00"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">{t('categories')}</label>
                  <select
                    value={productCategoryId}
                    onChange={(e) => setProductCategoryId(e.target.value)}
                    className="form-select"
                  >
                    <option value="">-- {t('selectCategory')} --</option>
                    {categories.filter(c => c.is_active).map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.icon} {cat.name_ar} / {cat.name_en}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">{t('image')}</label>
                  <div className="image-upload">
                    <input
                      type="file"
                      id="image-input"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="file-input"
                    />
                    <label htmlFor="image-input" className="upload-label">
                      {imagePreview ? (
                        <div className="image-preview">
                          <img src={imagePreview} alt="Preview" />
                          <button type="button" className="remove-image" onClick={() => { setImage(null); setImagePreview(null); }} aria-label={t('removeImage')}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                          </button>
                        </div>
                      ) : (
                        <div className="upload-placeholder">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="upload-icon">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                            <circle cx="8.5" cy="8.5" r="1.5"></circle>
                            <polyline points="21 15 16 10 5 21"></polyline>
                          </svg>
                          <span className="upload-text">{t('clickToUpload')}</span>
                          <span className="upload-hint">{t('imageHint')}</span>
                        </div>
                      )}
                    </label>
                  </div>
                </div>
              </div>

              <div className="tax-summary">
                <div className="tax-row">
                  <span>{t('priceLabel')}</span>
                  <span>${parsedPrice.toFixed(2)}</span>
                </div>
                <div className="tax-row">
                  <span>{t('taxLabel')} ({TAX_RATE}%)</span>
                  <span>${taxAmount.toFixed(2)}</span>
                </div>
                <div className="tax-row total">
                  <span>{t('totalLabel')}</span>
                  <span>${finalPrice.toFixed(2)}</span>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="spinner"></span>
                    {t('saving')}
                  </>
                ) : (
                  t('submit')
                )}
              </button>
            </form>
          </div>

          <div className="section-header" style={{ marginTop: '1rem' }}>
            <h2 className="section-title">{t('products')} ({products.length})</h2>
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <span>{t('loading')}</span>
            </div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="empty-icon">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                <line x1="12" y1="22.08" x2="12" y2="12"></line>
              </svg>
              <h3>{t('noProducts')}</h3>
              <p>{t('noProductsDesc')}</p>
            </div>
          ) : (
            <div className="table-container">
              <table role="grid">
                <thead>
                  <tr>
                    <th scope="col">{t('image')}</th>
                    <th scope="col">{t('productName')}</th>
                    <th scope="col">{t('price')}</th>
                    <th scope="col">{t('finalPrice')}</th>
                    <th scope="col">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="product-thumb">
                          {product.image ? (
                            <img src={`/uploads/${product.image}`} alt="" />
                          ) : (
                            <span className="no-image">📦</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="product-info-cell">
                          <span className="product-name">{lang === 'ar' ? product.name_ar : product.name_en}</span>
                          <span className="product-id">ID: {product.id}</span>
                        </div>
                      </td>
                      <td>${product.price.toFixed(2)}</td>
                      <td className="final-price">${product.final_price.toFixed(2)}</td>
                      <td>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(product.id)}
                          aria-label={`${t('delete')} ${lang === 'ar' ? product.name_ar : product.name_en}`}
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="btn-icon">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeTab === 'categories' && (
        <section className="dashboard-section" aria-labelledby="categories-heading">
          <div className="section-header">
            <h2 id="categories-heading" className="section-title">{editingCategoryId ? t('editCategory') : t('addCategory')}</h2>
          </div>

          <div className="form-card">
            {catError && <div className="alert alert-error">{catError}</div>}

            <form onSubmit={handleCategorySubmit} className="category-form">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">{t('categoryNameAr')} <span className="required">*</span></label>
                  <input
                    type="text"
                    value={catNameAr}
                    onChange={(e) => setCatNameAr(e.target.value)}
                    required
                    dir="rtl"
                    placeholder="اسم الفئة"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('categoryNameEn')} <span className="required">*</span></label>
                  <input
                    type="text"
                    value={catNameEn}
                    onChange={(e) => setCatNameEn(e.target.value)}
                    required
                    dir="ltr"
                    placeholder="Category name"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('icon')}</label>
                  <div className="icon-picker">
                    <input
                      type="text"
                      value={catIcon}
                      onChange={(e) => setCatIcon(e.target.value)}
                      placeholder="📦"
                      className="form-input icon-input"
                      maxLength={2}
                    />
                    <div className="icon-suggestions">
                      {icons.map((icon) => (
                        <button
                          key={icon}
                          type="button"
                          className={`icon-suggestion ${catIcon === icon ? 'selected' : ''}`}
                          onClick={() => setCatIcon(icon)}
                          aria-label={icon}
                          aria-pressed={catIcon === icon}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">{t('sortOrder')}</label>
                  <input
                    type="number"
                    value={catSortOrder}
                    onChange={(e) => setCatSortOrder(parseInt(e.target.value) || 0)}
                    min="0"
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-actions">
                {editingCategoryId && (
                  <button type="button" className="btn btn-secondary" onClick={cancelEditCategory}>
                    {t('cancel')}
                  </button>
                )}
                <button type="submit" className="btn btn-primary" disabled={catSubmitting}>
                  {catSubmitting ? (
                    <>
                      <span className="spinner"></span>
                      {t('saving')}
                    </>
                  ) : editingCategoryId ? (
                    t('update')
                  ) : (
                    t('create')
                  )}
                </button>
              </div>
            </form>
          </div>

          <div className="section-header" style={{ marginTop: '1rem' }}>
            <h2 className="section-title">{t('categories')} ({categories.filter(c => c.is_active).length})</h2>
          </div>

          {categoriesLoading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <span>{t('loading')}</span>
            </div>
          ) : categories.length === 0 ? (
            <div className="empty-state">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="empty-icon">
                <line x1="18" y1="20" x2="18" y2="10"></line>
                <line x1="12" y1="20" x2="12" y2="4"></line>
                <line x1="6" y1="20" x2="6" y2="14"></line>
              </svg>
              <h3>{t('noCategories')}</h3>
              <p>{t('noCategoriesDesc')}</p>
            </div>
          ) : (
            <div className="table-container">
              <table role="grid">
                <thead>
                  <tr>
                    <th scope="col">{t('icon')}</th>
                    <th scope="col">{t('categoryName')}</th>
                    <th scope="col">{t('sortOrder')}</th>
                    <th scope="col">{t('status')}</th>
                    <th scope="col">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => (
                    <tr key={category.id}>
                      <td>
                        <span className="category-icon-cell" aria-hidden="true">{category.icon}</span>
                      </td>
                      <td>
                        <div className="category-info-cell">
                          <span className="category-name-ar">{category.name_ar}</span>
                          <span className="category-name-en">{category.name_en}</span>
                        </div>
                      </td>
                      <td>{category.sort_order}</td>
                      <td>
                        <span className={`status-badge ${category.is_active ? 'active' : 'inactive'}`}>
                          {category.is_active ? t('active') : t('inactive')}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn btn-icon btn-secondary"
                            onClick={() => handleEditCategory(category)}
                            aria-label={`${t('edit')} ${category.name_ar}`}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                          </button>
                          <button
                            className="btn btn-icon btn-danger"
                            onClick={() => handleDeleteCategory(category.id)}
                            aria-label={`${t('delete')} ${category.name_ar}`}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeTab === 'banners' && (
        <section className="dashboard-section" aria-labelledby="banners-heading">
          <div className="section-header">
            <h2 id="banners-heading" className="section-title">{editingBannerId ? t('editCategory') : t('addBanner')}</h2>
          </div>

          <div className="form-card">
            {banError && <div className="alert alert-error">{banError}</div>}

            <form onSubmit={handleBannerSubmit} className="category-form" encType="multipart/form-data">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">{t('bannerTitleAr')} <span className="required">*</span></label>
                  <input
                    type="text"
                    value={banTitleAr}
                    onChange={(e) => setBanTitleAr(e.target.value)}
                    required
                    dir="rtl"
                    placeholder="عنوان الإعلان"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('bannerTitleEn')} <span className="required">*</span></label>
                  <input
                    type="text"
                    value={banTitleEn}
                    onChange={(e) => setBanTitleEn(e.target.value)}
                    required
                    dir="ltr"
                    placeholder="Banner title"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('bannerSubtitleAr')}</label>
                  <textarea
                    value={banSubtitleAr}
                    onChange={(e) => setBanSubtitleAr(e.target.value)}
                    dir="rtl"
                    placeholder="نص الإعلان الفرعي..."
                    rows={2}
                    className="form-textarea"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('bannerSubtitleEn')}</label>
                  <textarea
                    value={banSubtitleEn}
                    onChange={(e) => setBanSubtitleEn(e.target.value)}
                    dir="ltr"
                    placeholder="Banner subtitle..."
                    rows={2}
                    className="form-textarea"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('bannerBgColor')}</label>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <input
                      type="color"
                      value={banBgColor}
                      onChange={(e) => setBanBgColor(e.target.value)}
                      style={{ width: 40, height: 36, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', cursor: 'pointer', padding: 2 }}
                    />
                    <input
                      type="text"
                      value={banBgColor}
                      onChange={(e) => setBanBgColor(e.target.value)}
                      className="form-input"
                      style={{ flex: 1 }}
                      placeholder="#1a1a2e"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">{t('bannerLink')}</label>
                  <input
                    type="text"
                    value={banLink}
                    onChange={(e) => setBanLink(e.target.value)}
                    placeholder="/shop"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('sortOrder')}</label>
                  <input
                    type="number"
                    value={banSortOrder}
                    onChange={(e) => setBanSortOrder(parseInt(e.target.value) || 0)}
                    min="0"
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                <label className="form-label">{t('bannerImage')}</label>
                <div className="image-upload">
                  <input
                    type="file"
                    id="banner-image-input"
                    accept="image/*"
                    onChange={handleBanImageChange}
                    className="file-input"
                  />
                  <label htmlFor="banner-image-input" className="upload-label">
                    {banImagePreview ? (
                      <div className="image-preview">
                        <img src={banImagePreview} alt="Preview" />
                        <button type="button" className="remove-image" onClick={() => { setBanImage(null); setBanImagePreview(null); }} aria-label={t('removeImage')}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>
                      </div>
                    ) : (
                      <div className="upload-placeholder">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="upload-icon">
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                          <circle cx="8.5" cy="8.5" r="1.5"></circle>
                          <polyline points="21 15 16 10 5 21"></polyline>
                        </svg>
                        <span className="upload-text">{t('clickToUpload')}</span>
                        <span className="upload-hint">{t('imageHint')}</span>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <div className="form-actions">
                {editingBannerId && (
                  <button type="button" className="btn btn-secondary" onClick={cancelEditBanner}>
                    {t('cancel')}
                  </button>
                )}
                <button type="submit" className="btn btn-primary" disabled={banSubmitting}>
                  {banSubmitting ? (
                    <>
                      <span className="spinner"></span>
                      {t('saving')}
                    </>
                  ) : editingBannerId ? (
                    t('update')
                  ) : (
                    t('create')
                  )}
                </button>
              </div>
            </form>
          </div>

          <div className="section-header" style={{ marginTop: '1rem' }}>
            <h2 className="section-title">{t('banners')} ({banners.filter(b => b.is_active).length})</h2>
          </div>

          {bannersLoading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <span>{t('loading')}</span>
            </div>
          ) : banners.length === 0 ? (
            <div className="empty-state">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="empty-icon">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
              <h3>{t('noBanners')}</h3>
              <p>{t('noBannersDesc')}</p>
            </div>
          ) : (
            <div className="table-container">
              <table role="grid">
                <thead>
                  <tr>
                    <th scope="col">{t('image')}</th>
                    <th scope="col">{t('bannerTitleAr')}</th>
                    <th scope="col">{t('bannerTitleEn')}</th>
                    <th scope="col">{t('sortOrder')}</th>
                    <th scope="col">{t('status')}</th>
                    <th scope="col">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {banners.map((banner) => (
                    <tr key={banner.id}>
                      <td>
                        <div className="product-thumb">
                          {banner.image ? (
                            <img src={`/uploads/${banner.image}`} alt="" style={{ objectFit: 'cover' }} />
                          ) : (
                            <span className="no-image">🖼</span>
                          )}
                        </div>
                      </td>
                      <td>{banner.title_ar}</td>
                      <td>{banner.title_en}</td>
                      <td>{banner.sort_order}</td>
                      <td>
                        <span className={`status-badge ${banner.is_active ? 'active' : 'inactive'}`}>
                          {banner.is_active ? t('active') : t('inactive')}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn btn-icon btn-secondary"
                            onClick={() => handleEditBanner(banner)}
                            aria-label={`${t('edit')} ${banner.title_ar}`}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                          </button>
                          <button
                            className="btn btn-icon btn-danger"
                            onClick={() => handleDeleteBanner(banner.id)}
                            aria-label={`${t('delete')} ${banner.title_ar}`}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  )
}