import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useLang } from '../contexts/LangContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { t, toggleLang } = useLang()

  return (
    <>
      <div className="top-bar">
        <button onClick={toggleLang}>{t('langSwitch')}</button>
        <Link to="/">Help</Link>
      </div>

      <nav className="navbar">
        <Link to="/" className="navbar-brand">
          MAJ<span>D</span>
        </Link>

        <div className="navbar-search">
          <input type="text" placeholder={t('searchPlaceholder')} />
          <button>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.3-4.3"/>
            </svg>
          </button>
        </div>

        <div className="navbar-links">
          <Link to="/" className="nav-link">
            {t('home')}
          </Link>

          {user ? (
            <>
              <Link to="/dashboard" className="nav-link">
                {t('dashboard')}
                <small>{t('manageProducts')}</small>
              </Link>
              <button onClick={logout} className="nav-link">
                {t('logout')}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">
                {t('hello')}, {t('login')}
                <small>{t('accountList')}</small>
              </Link>
              <Link to="/register" className="nav-link nav-link-accent">
                {t('register')}
              </Link>
            </>
          )}
        </div>
      </nav>
    </>
  )
}
