import { Helmet } from "react-helmet-async";
import "./staticpage.css";

export default function Hakkimizda() {
  return (
    <div className="static-page">
      <Helmet>
        <title>Hakkımızda | Hesaplayıcım</title>
        <meta
          name="description"
          content="Hesaplayıcım'ın hikayesi ve amacı hakkında bilgi alın. Herkesin kendi hesaplayıcısını oluşturup paylaşabildiği ücretsiz bir topluluk platformu."
        />
      </Helmet>

      <h1 className="static-page__title">Hakkımızda</h1>
      <p className="static-page__updated">Son güncelleme: Temmuz 2026</p>

      <div className="static-page__section">
        <h2>Biz Kimiz?</h2>
        <p>
          Hesaplayıcım, günlük hayatın her alanında ihtiyaç duyulan hesaplamaları
          tek bir çatı altında toplamak amacıyla kurulmuş, Türkçe bir topluluk
          platformudur. Matematikten sağlığa, finanstan istatistiğe kadar
          birçok kategoride kullanıcıların hem hazır hesaplayıcıları
          kullanabildiği hem de kendi hesaplayıcılarını oluşturup
          paylaşabildiği bir alan sunuyoruz.
        </p>
      </div>

      <div className="static-page__section">
        <h2>Misyonumuz</h2>
        <p>
          Karmaşık formülleri herkes için erişilebilir kılmak istiyoruz.
          Kullanıcıların birkaç dakika içinde
          kendi ihtiyacına özel bir hesaplayıcı oluşturabilmesini ve bunu
          tüm topluluk için paylaşabilmesini sağlıyoruz.
        </p>
      </div>

      <div className="static-page__section">
        <h2>Neden Hesaplayıcım?</h2>
        <ul>
          <li>Tamamen ücretsiz kullanım</li>
          <li>Türkçe arayüz ve Türkçe formül desteği</li>
          <li>Topluluk tarafından üretilen hesaplayıcılar</li>
          <li>Kendi hesaplayıcını dakikalar içinde oluşturma imkanı</li>
        </ul>
      </div>

      <div className="static-page__section">
        <h2>İletişim</h2>
        <p>
          Görüş, öneri ya da işbirliği talepleriniz için{" "}
          <a href="/iletisim" style={{ color: "var(--accent)" }}>
            İletişim
          </a>{" "}
          sayfamızdan bize ulaşabilirsiniz.
        </p>
      </div>
    </div>
  );
}