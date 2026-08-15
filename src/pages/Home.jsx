import { Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import './home.css'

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
        <link rel="canonical" href="https://hesaplayicim.com/" />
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

      {/* EXPLORE */}

      {/* CTA */}
      <div className="home__cta">
        <h2>Kendi Hesaplayıcını<br />Oluştur Ve Paylaş.</h2>
        <p>Formülünü gir, hesaplayıcını oluştur ve ücretsiz kullanmaya başla!</p>
        <div className="home__btn-group">
          <Link to="/olustur" className="home__btn primary">Ücretsiz başla →</Link>
          <Link to="/kesfet" className="home__btn outline">Keşfet</Link>
        </div>
      </div>
    </>
  )
}