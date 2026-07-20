import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useAuth } from '../context/useAuth'
import './logreg.css'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const data = await login(form.email, form.password)

      if (!data.success) {
        setError(data.message || 'Giriş başarısız.')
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
        <title>Giriş Yap | Hesaplayıcım</title>
        <meta
          name="description"
          content="Hesaplayıcım hesabına giriş yap, oluşturduğun ve kaydettiğin hesaplayıcılara ulaş."
        />
      </Helmet>

      <div className="login__bg" />

      <div className="login__box">
        <Link to="/" className="login__logo">
          <img src="/logo.svg" alt="Hesaplayıcım" className="login__logo-icon" />
          <span className="login__logo-text">Hesaplayıcım</span>
        </Link>

        <h1 className="login__title">Tekrar hoş geldin</h1>
        <p className="login__subtitle">
          Hesabın yok mu? <Link to="/kayit">Kayıt ol</Link>
        </p>

        <form className="login__form" onSubmit={handleSubmit}>
          {error && <div className="login__error">{error}</div>}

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

          <div className="login__forgot">
            <Link to="/sifremi-unuttum">Şifremi unuttum</Link>
          </div>

          <button
            type="submit"
            className="login__submit"
            disabled={loading}
          >
            {loading ? 'Giriş yapılıyor...' : 'Giriş Yap →'}
          </button>
        </form>
      </div>
    </div>
  )
}