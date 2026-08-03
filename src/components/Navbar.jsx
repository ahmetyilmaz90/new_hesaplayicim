import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect, useRef, useCallback } from 'react'
import { useAuth } from '../context/useAuth'
import './navbar.css'

export default function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, loading, logout } = useAuth()
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark')
  const [menuOpen, setMenuOpen] = useState(false)
  const [prevPathname, setPrevPathname] = useState(location.pathname)
  const menuRef = useRef(null)

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light')
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = useCallback((e) => {
    const next = theme === 'dark' ? 'light' : 'dark'
    const btn = e.currentTarget
    const rect = btn.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    )
    const glow = next === 'light' ? '#d43d17' : '#ff5c35'
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    btn.classList.remove('spin')
    void btn.offsetWidth
    if (!reduced) btn.classList.add('spin')

    if (!document.startViewTransition || reduced) {
      setTheme(next)
      return
    }

    const transition = document.startViewTransition(() => {
      setTheme(next)
    })

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 900,
          easing: 'cubic-bezier(.65,0,.35,1)',
          pseudoElement: '::view-transition-new(root)',
        }
      )

      document.documentElement.animate(
        {
          filter: [
            'drop-shadow(0 0 0px transparent)',
            `drop-shadow(0 0 55px ${glow})`,
            'drop-shadow(0 0 0px transparent)',
          ],
        },
        {
          duration: 900,
          easing: 'ease-out',
          pseudoElement: '::view-transition-new(root)',
        }
      )
    })
  }, [theme])

  // Route değiştiğinde mobil menüyü otomatik kapat.
  // Efekt yerine render sırasında karşılaştırıp state ayarlıyoruz;
  // böylece "cascading renders" uyarısına yol açan setState-in-effect'ten kaçınıyoruz.
  if (location.pathname !== prevPathname) {
    setPrevPathname(location.pathname)
    setMenuOpen(false)
  }

  // Menü dışına tıklanınca veya Escape'e basılınca kapat
  useEffect(() => {
    if (!menuOpen) return

    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') setMenuOpen(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [menuOpen])

  const toggleMenu = () => setMenuOpen(o => !o)

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  const links = [
    { to: '/kesfet', label: 'Hesaplayıcıları Keşfet' },
    { to: '/hesaplayici-nasil-olusturulur', label: 'Hesaplayıcı Nasıl Oluşturulur?' },
    { to: '/olustur', label: 'Hesaplayıcı Oluştur' },
    { to: '/hesaplayicilarim', label: 'Hesaplayıcılarım' },
  ]

  return (
    <nav className="navbar" ref={menuRef}>
      <Link to="/" className="navbar__logo">
        <img src="/logo.svg" alt="Hesaplayıcım" className="navbar__logo-icon" width={32} height={32} />
        Hesaplayıcım
      </Link>

      <ul className="navbar__links">
        {links.map(l => (
          <li key={l.to}>
            <Link
              to={l.to}
              className={`navbar__link ${location.pathname === l.to ? 'active' : ''}`}
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="navbar__right">
        <button onClick={toggleTheme} className="navbar__theme-btn">
          <img src={theme === 'dark' ? '/sun.svg' : '/moon.svg'} alt="tema" width={30} height={30} />
        </button>

        {!loading && (
          user ? (
            <div className="navbar__user navbar__user--desktop">
              <span className="navbar__username">{user.username}</span>
              <button onClick={handleLogout} className="navbar__logout">Çıkış Yap</button>
            </div>
          ) : (
            <div className="navbar__auth navbar__auth--desktop">
              <Link to="/giris" className="navbar__login">Giriş Yap</Link>
              <Link to="/kayit" className="navbar__register">Kayıt Ol</Link>
            </div>
          )
        )}

        <button
          className={`navbar__hamburger ${menuOpen ? 'is-open' : ''}`}
          onClick={toggleMenu}
          aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
          aria-expanded={menuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      {/* Navbar'ın hemen altına açılan basit dropdown — yana kayma yok, overlay yok */}
      <div className={`navbar__dropdown ${menuOpen ? 'is-open' : ''}`}>
        <ul className="navbar__dropdown-links">
          {links.map(l => (
            <li key={l.to}>
              <Link
                to={l.to}
                className={`navbar__dropdown-link ${location.pathname === l.to ? 'active' : ''}`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="navbar__dropdown-auth">
          {!loading && (
            user ? (
              <>
                <span className="navbar__username">{user.username}</span>
                <button onClick={handleLogout} className="navbar__logout">Çıkış Yap</button>
              </>
            ) : (
              <>
                <Link to="/giris" className="navbar__login">Giriş Yap</Link>
                <Link to="/kayit" className="navbar__register">Kayıt Ol</Link>
              </>
            )
          )}
        </div>
      </div>
    </nav>
  )
}