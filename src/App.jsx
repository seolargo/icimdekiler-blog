import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useLang } from './i18n.jsx'
import AuthorPortrait from './AuthorPortrait.jsx'
import AskAI from './AskAI.jsx'

// blog başlığı ve alt bilgi — buradan kişiselleştirebilirsin
export const SITE = {
  title: 'Ömer Faruk Yavuz',
}

// İletişim bağlantıları — buradan düzenleyebilirsin. `url` boş bırakılan atlanır.
// E-posta için "mailto:...", diğerleri için tam adres yaz.
export const CONTACTS = [
  { label: 'E-posta', url: 'mailto:mail.omerfaruk@gmail.com' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/ömer-faruk-y-15343a147/' },
  { label: 'GitHub', url: 'https://github.com/seolargo' },
  { label: 'X', url: '' },
  { label: 'Medium', url: '' },
].filter((c) => c.url)

function LangSwitch() {
  const { lang, setLang } = useLang()
  return (
    <div className="lang-switch" role="group" aria-label="Dil / Language">
      <button
        type="button"
        className={`lang-btn${lang === 'tr' ? ' is-active' : ''}`}
        onClick={() => setLang('tr')}
        aria-pressed={lang === 'tr'}
      >
        TR
      </button>
      <span className="lang-sep">/</span>
      <button
        type="button"
        className={`lang-btn${lang === 'en' ? ' is-active' : ''}`}
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
      >
        EN
      </button>
    </div>
  )
}

// Sekme şeridi tek satır ve kaydırma çubuğu gizli: orta genişlikteki pencerede
// sondaki sekmeler taşar. Etkin sekmeyi görünür alana getir, fare tekerini de
// şeritte yatay kaydırmaya çevir.
function useNavStrip() {
  const ref = useRef(null)
  const { pathname } = useLocation()
  useEffect(() => {
    const nav = ref.current
    const active = nav?.querySelector('.nav-tab.active')
    if (!nav || !active || nav.scrollWidth <= nav.clientWidth) return
    const r = active.getBoundingClientRect(), n = nav.getBoundingClientRect()
    if (r.left < n.left || r.right > n.right) nav.scrollLeft += r.left - n.left - (n.width - r.width) / 2
  }, [pathname])
  useEffect(() => {
    const nav = ref.current
    if (!nav) return
    const onWheel = (e) => {
      if (nav.scrollWidth <= nav.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      const before = nav.scrollLeft
      nav.scrollLeft += e.deltaY
      if (nav.scrollLeft !== before) e.preventDefault()
    }
    nav.addEventListener('wheel', onWheel, { passive: false })
    return () => nav.removeEventListener('wheel', onWheel)
  }, [])
  return ref
}

export default function App() {
  const { t } = useLang()
  const navRef = useNavStrip()
  return (
    <div className="site">
      <LangSwitch />
      <header className="site-header">
        <div className="brand">
          <Link to="/" className="brand-person">
            <img
              className="brand-photo"
              src={`${import.meta.env.BASE_URL}profile.jpeg`}
              alt={SITE.title}
            />
            <span className="brand-name">{SITE.title}</span>
            <span className="brand-role">{t('role')}</span>
          </Link>
          <div className="ai-actions">
            <AuthorPortrait />
            <AskAI />
          </div>
          <Link to="/" className="brand-title">İçimdekiler</Link>
        </div>
      </header>

      <nav className="site-nav" aria-label={t('sections')} ref={navRef}>
        <NavLink to="/" end className="nav-tab">
          {t('writings')}
        </NavLink>
        <NavLink to="/rehberler" className="nav-tab">
          {t('guides')}
        </NavLink>
        <NavLink to="/muzik" className="nav-tab">
          {t('music')}
        </NavLink>
        <NavLink to="/oneriler" className="nav-tab">
          {t('recommendations')}
        </NavLink>
        <NavLink to="/projeler" className="nav-tab">
          {t('projects')}
        </NavLink>
        <NavLink to="/duvarlar" className="nav-tab">
          {t('walls')}
        </NavLink>
        <NavLink to="/kod-duvarlari" className="nav-tab">
          {t('codeWalls')}
        </NavLink>
        <NavLink to="/kavramlar" className="nav-tab">
          {t('concepts')}
        </NavLink>
        <NavLink to="/kitaplar" className="nav-tab">
          {t('books')}
        </NavLink>
        <NavLink to="/insan" className="nav-tab">
          {t('human')}
        </NavLink>
        <NavLink to="/ask" className="nav-tab">
          {t('love')}
        </NavLink>
        <NavLink to="/dans" className="nav-tab">
          {t('dance')}
        </NavLink>
        <NavLink to="/resimler" className="nav-tab">
          {t('paintings')}
        </NavLink>
      </nav>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        {CONTACTS.length > 0 && (
          <div className="footer-contact">
            <span className="footer-label">{t('contact')}</span>
            {CONTACTS.map((c) => {
              const external = c.url.startsWith('http')
              return (
                <a
                  key={c.label}
                  href={c.url}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {c.label}
                </a>
              )
            })}
          </div>
        )}
        <div className="footer-meta">
          <span>© {new Date().getFullYear()} {SITE.title}</span>
          <span className="footer-updated">
            {t('lastUpdate')}:{' '}
            {new Date(__LAST_CHANGE__).toLocaleString(t('locale'), {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
          </span>
        </div>
      </footer>
    </div>
  )
}
