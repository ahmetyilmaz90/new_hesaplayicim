import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useAuth } from '../context/useAuth'
import './logreg.css'

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [form, setForm] = useState({ username: '', email: '', password: '', password_confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.password_confirm) {
      setError('Şifreler eşleşmiyor.')
      return
    }

    if (form.password.length < 6) {
      setError('Şifre en az 6 karakter olmalı.')
      return
    }

    setLoading(true)

    try {
      const data = await register(form.username, form.email, form.password)

      if (!data.success) {
        setError(data.message || 'Kayıt başarısız.')
        return
      }

      navigate('/')
    } catch {
      setError('Sunucuya bağlanılamadı.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login">
      <Helmet>
        <title>Kayıt Ol | Hesaplayıcım</title>
        <meta
          name="description"
          content="Hesaplayıcım'a ücretsiz kayıt ol, kendi hesaplayıcılarını oluştur ve topluluğun araçlarını kullan."
        />
      </Helmet>

      <div className="login__bg" />

      <div className="login__box">
        <Link to="/" className="login__logo">
          <img src="/logo.svg" alt="Hesaplayıcım" className="login__logo-icon" />
          <span className="login__logo-text">Hesaplayıcım</span>
        </Link>

        <h1 className="login__title">Hesap oluştur</h1>
        <p className="login__subtitle">
          Zaten hesabın var mı? <Link to="/giris">Giriş yap</Link>
        </p>

        <form className="login__form" onSubmit={handleSubmit}>
          {error && <div className="login__error">{error}</div>}

          <div className="login__field">
            <label className="login__label">Kullanıcı adı</label>
            <input
              className="login__input"
              type="text"
              name="username"
              placeholder="ahmet123"
              value={form.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="login__field">
            <label className="login__label">E-posta</label>
            <input
              className="login__input"
              type="email"
              name="email"
              placeholder="ornek@mail.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="login__field">
            <label className="login__label">Şifre</label>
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
            <label className="login__label">Şifre tekrar</label>
            <input
              className="login__input"
              type="password"
              name="password_confirm"
              placeholder="••••••••"
              value={form.password_confirm}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="login__submit"
            disabled={loading}
          >
            {loading ? 'Kayıt olunuyor...' : 'Kayıt Ol →'}
          </button>

          <p style={{ fontSize: '0.78rem', color: 'var(--muted)', textAlign: 'center' }}>
            Kayıt olarak{' '}
            <Link to="/kullanici-sozlesmesi" style={{ color: 'var(--accent)' }}>Kullanıcı Sözleşmesi</Link>
            {' '}ve{' '}
            <Link to="/gizlilik" style={{ color: 'var(--accent)' }}>Gizlilik Politikası</Link>'nı
            {' '}kabul etmiş olursunuz.
          </p>
        </form>
      </div>
    </div>
  )
}