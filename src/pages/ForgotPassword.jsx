import { useState } from 'react'
import { Link } from 'react-router-dom'
import './logreg.css'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/forgot-password.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()

      if (!data.success) {
        setError(data.message || 'Bir hata oluştu.')
        return
      }

      setSent(true)
    } catch {
      setError('Sunucuya bağlanılamadı.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login">
      <div className="login__bg" />

      <div className="login__box">
        <Link to="/" className="login__logo">
          <img src="/logo.svg" alt="Hesaplayıcım" className="login__logo-icon" />
          <span className="login__logo-text">Hesaplayıcım</span>
        </Link>

        <h1 className="login__title">Şifremi unuttum</h1>
        <p className="login__subtitle">
          Hesabına kayıtlı e-posta adresini gir, sana sıfırlama bağlantısı gönderelim.
        </p>

        {sent ? (
          <div className="login__form">
            <p style={{ color: 'var(--muted, #9a9aa5)', lineHeight: 1.6 }}>
              Eğer <strong>{email}</strong> sistemde kayıtlıysa, bir şifre sıfırlama
              bağlantısı gönderdik. Gelen kutunu (ve spam klasörünü) kontrol et.
            </p>
            <p className="login__subtitle" style={{ marginTop: '16px' }}>
              <Link to="/giris">Giriş sayfasına dön</Link>
            </p>
          </div>
        ) : (
          <form className="login__form" onSubmit={handleSubmit}>
            {error && <div className="login__error">{error}</div>}

            <div className="login__field">
              <label className="login__label">E-posta</label>
              <input
                className="login__input"
                type="email"
                name="email"
                placeholder="ornek@mail.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError('')
                }}
                required
              />
            </div>

            <button type="submit" className="login__submit" disabled={loading}>
              {loading ? 'Gönderiliyor...' : 'Sıfırlama Bağlantısı Gönder →'}
            </button>

            <p className="login__subtitle" style={{ marginTop: '16px' }}>
              <Link to="/giris">Giriş sayfasına dön</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  )
}