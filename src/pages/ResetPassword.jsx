import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import './logreg.css'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''

  const [form, setForm] = useState({ password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!token) {
      setError('Geçersiz veya eksik bağlantı. Lütfen sıfırlama işlemini tekrar başlatın.')
      return
    }

    if (form.password.length < 6) {
      setError('Şifre en az 6 karakter olmalı.')
      return
    }

    if (form.password !== form.confirm) {
      setError('Şifreler eşleşmiyor.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/reset-password.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password: form.password }),
      })
      const data = await res.json()

      if (!data.success) {
        setError(data.message || 'Bir hata oluştu.')
        return
      }

      setSuccess(true)
      setTimeout(() => navigate('/giris'), 2500)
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

        <h1 className="login__title">Yeni şifre belirle</h1>
        <p className="login__subtitle">
          Hesabın için yeni bir şifre gir.
        </p>

        {!token && (
          <div className="login__error">
            Geçersiz veya eksik bağlantı. Lütfen{' '}
            <Link to="/sifremi-unuttum">şifremi unuttum</Link> sayfasından tekrar deneyin.
          </div>
        )}

        {success ? (
          <p style={{ color: 'var(--muted, #9a9aa5)', lineHeight: 1.6 }}>
            Şifren güncellendi, giriş sayfasına yönlendiriliyorsun...
          </p>
        ) : (
          <form className="login__form" onSubmit={handleSubmit}>
            {error && <div className="login__error">{error}</div>}

            <div className="login__field">
              <label className="login__label">Yeni Şifre</label>
              <input
                className="login__input"
                type="password"
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="login__field">
              <label className="login__label">Yeni Şifre (Tekrar)</label>
              <input
                className="login__input"
                type="password"
                name="confirm"
                placeholder="••••••••"
                value={form.confirm}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="login__submit" disabled={loading || !token}>
              {loading ? 'Güncelleniyor...' : 'Şifreyi Güncelle →'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}