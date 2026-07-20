import { Link } from 'react-router-dom'
import './footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__top">

        {/* BRAND */}
        <div>
          <Link to="/" className="footer__brand-logo">
            <img src="/logo.svg" alt="Hesaplayıcım" className="footer__brand-logo-icon" width={32} height={32} />
            Hesaplayıcım
          </Link>
          <p className="footer__brand-desc">
            Matematik'ten sağlığa, ticaretten fiziğe. İhtiyacın olan tüm hesaplama araçları tek bir yerde. Ücretsiz, hızlı ve doğru.
          </p>
        </div>

        {/* ARAÇLAR */}
        <div>
          <div className="footer__col-title">Araçlar</div>
          <ul className="footer__col-links">
            <li><Link to="/kesfet">Hesaplayıcıları Keşfet</Link></li>
            <li><Link to="/hesaplayici-nasil-olusturulur">Hesaplayıcı Nasıl Oluşturulur?</Link></li>
            <li><Link to="/olustur">Hesaplayıcı Oluştur</Link></li>
            <li><Link to="/hesaplayicilarim">Hesaplayıcılarım</Link></li>
          </ul>
        </div>

        {/* HESAP */}
        <div>
          <div className="footer__col-title">Hesap</div>
          <ul className="footer__col-links">
            <li><Link to="/giris">Giriş Yap</Link></li>
            <li><Link to="/kayit">Kayıt Ol</Link></li>
          </ul>
        </div>

        {/* ŞİRKET */}
        <div>
          <div className="footer__col-title">Site</div>
          <ul className="footer__col-links">
            <li><Link to="/hakkimizda">Hakkımızda</Link></li>
            <li><Link to="/iletisim">İletişim</Link></li>
            <li><Link to="/gizlilik">Gizlilik Politikası</Link></li>
            <li><Link to="/kullanici-sozlesmesi">Kullanıcı Sözleşmesi</Link></li>
            <li><Link to="/cerez-politikasi">Çerez Politikası</Link></li>
          </ul>
        </div>

      </div>

      <hr className="footer__divider" />

      <div className="footer__bottom">
        <span className="footer__copy">
          © 2026 <span>hesaplayicim.com</span> · Tüm hakları saklıdır.
        </span>
      </div>
    </footer>
  )
}