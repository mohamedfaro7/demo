import { Link } from 'react-router-dom'
import { useLang } from '../contexts/LangContext'

export default function Footer() {
  const { t, lang } = useLang()

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3 className="footer-brand">MAJ<span>D</span></h3>
          <p className="footer-desc">{t('footerDesc')}</p>
        </div>
        <div className="footer-links">
          <div className="footer-col">
            <h4>{t('quickLinks')}</h4>
            <Link to="/">{t('home')}</Link>
            <Link to="/shop">{t('products')}</Link>
            <Link to="/dashboard">{t('dashboard')}</Link>
          </div>
          <div className="footer-col">
            <h4>{t('support')}</h4>
            <a href="#">{t('contactUs')}</a>
            <a href="#">{t('faq')}</a>
            <a href="#">{t('shippingInfo')}</a>
          </div>
          <div className="footer-col">
            <h4>{t('legal')}</h4>
            <a href="#">{t('privacyPolicy')}</a>
            <a href="#">{t('termsOfService')}</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} MAJD. {t('rightsReserved')}</p>
      </div>
    </footer>
  )
}
