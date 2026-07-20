import { Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import './home.css'



const categories = [
  { icon: '/matematik-icon.svg', name: 'Matematik', slug: 'matematik' },
  { icon: '/istatistik-icon.svg', name: 'İstatistik', slug: 'istatistik' },
  { icon: '/saglik-icon.svg', name: 'Sağlık', slug: 'saglik' },
  { icon: '/finans-icon.svg', name: 'Ticaret', slug: 'ticaret' },
  { icon: '/geometri-icon.svg', name: 'Geometri', slug: 'geometri' },
  { icon: '/fizik-icon.svg', name: 'Fizik', slug: 'fizik' },
  { icon: '/zaman-icon.svg', name: 'Zaman', slug: 'zaman' },
  { icon: '/ozel-icon.svg', name: 'Özel', slug: 'ozel' },
]

export default function Home() {
  const [search, setSearch] = useState('')
  const [totalCount, setTotalCount] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    async function fetchCount() {
      try {
        const res = await fetch('/api/calculators/count.php')
        const data = await res.json()
        if (data.success) {
          setTotalCount(data.total)
        }
      } catch {
        // sessizce yut, sayı gösterilmez
      }
    }
    fetchCount()
  }, [])

  const handleSearch = (e) => {
    if (e.key === 'Enter' && search.trim()) {
      navigate(`/kesfet?q=${encodeURIComponent(search.trim())}`)
    }
  }

  return (
    <>
      <Helmet>
        <title>Hesaplayıcım - Ücretsiz Online Hesaplama Araçları</title>
        <meta
          name="description"
          content="Matematik, istatistik, sağlık, finans ve daha fazlası için ücretsiz online hesaplayıcılar. Kendi hesaplayıcını oluştur, paylaş ve topluluktan hazır araçları kullan."
        />
      </Helmet>

      {/* HERO */}
      <section className="home__hero">
        <div className="home__hero-bg" />
        <div className="home__hero-grid" />

        <h1>
          Her Hesabın İçin<br />
          <em>Tek Adres.</em>
        </h1>

        <p>
          Matematik'ten sağlığa, ticaretten fiziğe. İhtiyacın olan tüm
          hesaplama araçları burada. Ücretsiz, hızlı ve doğru.
        </p>

        <div className="home__search-wrap">
          <span className="home__search-icon">🔍</span>
          <input
            type="text"
            placeholder="Ne hesaplamak istiyorsun? (ör. BMI, faiz, faktöriyel...)"
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={handleSearch}
          />
        </div>

        <div className="home__stats">
          <div className="home__stat">
            <div className="n">{totalCount !== null ? totalCount : '—'}</div>
            <div className="l">Hesaplayıcı Üretildi</div>
          </div>
        </div>
      </section>

      {/* 3 MAIN CARDS */}
      <div className="home__main-cards">
        <Link to="/kesfet" className="home__main-card c1">
          <div className="home__card-num">01</div>
          <div className="home__card-icon">🧭</div>
          <div className="home__card-arrow">→</div>
          <h2>Hesaplayıcıları Keşfet</h2>
          <p>Topluluktan yüzlerce hazır hesaplayıcıya göz at ve hemen kullan.</p>
        </Link>

        <Link to="/olustur" className="home__main-card c2">
          <div className="home__card-num">02</div>
          <div className="home__card-icon">✦</div>
          <div className="home__card-arrow">→</div>
          <h2>Hesaplayıcı Oluştur</h2>
          <p>Kendi ihtiyacın olan hesaplayıcını oluştur! İstersen sana özel olsun, istersen herkes kullansın.</p>
        </Link>

        <Link to="/hesaplayicilarim" className="home__main-card c3">
          <div className="home__card-num">03</div>
          <div className="home__card-icon">📌</div>
          <div className="home__card-arrow">→</div>
          <h2>Hesaplayıcıların</h2>
          <p>Oluşturduğun ve kaydettiğin araçlar hep burada, tek tıkla ulaş.</p>
        </Link>
      </div>

      {/* CATEGORIES */}
      <div className="home__section">
        <div className="home__section-label">Kategoriler</div>
        <div className="home__section-title">Her Konuda<br />Hesaplama Aracı</div>
        <div className="home__cat-grid">
          {categories.map(cat => (
            <Link
              key={cat.slug}
              to={`/kesfet?kategori=${encodeURIComponent(cat.name)}`}
              className="home__cat-card"
            >
              <img className="home__cat-icon" src={cat.icon} alt={cat.slug} />
              <div className="home__cat-name">{cat.name}</div>
            </Link>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="home__cta">
        <h2>Kendi Hesaplayıcını<br />Oluştur Ve Paylaş.</h2>
        <p>Formülünü gir, hesaplayıcını oluştur ve ücretsiz kullanmaya başla!</p>
        <div className="home__btn-group">
          <Link to="/kayit" className="home__btn primary">Ücretsiz başla →</Link>
          <Link to="/kesfet" className="home__btn outline">Keşfet</Link>
        </div>
      </div>
    </>
  )
}