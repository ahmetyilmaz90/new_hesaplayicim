import { Helmet } from "react-helmet-async";
import "./staticpage.css";

export default function Iletisim() {
  return (
    <div className="static-page">
      <Helmet>
        <title>İletişim | Hesaplayıcım</title>
        <meta
          name="description"
          content="Sorularınız, önerileriniz veya işbirliği talepleriniz için Hesaplayıcım ekibiyle iletişime geçin."
        />
      </Helmet>

      <h1 className="static-page__title">İletişim</h1>
      <p className="static-page__updated">Son güncelleme: Temmuz 2026</p>

      <div className="static-page__section">
        <p>
          Sorularınız, önerileriniz, hata bildirimleriniz ya da işbirliği
          talepleriniz için aşağıdaki e-posta adresinden bize ulaşabilirsiniz.
          Mesajlarınıza en kısa sürede dönüş yapmaya çalışıyoruz.
        </p>

        <div className="static-page__contact-box">
          <p>
            <strong>E-posta:</strong>{" "}
            <a href="mailto:hesaplayicim@gmail.com">hesaplayicim@gmail.com</a>
          </p>
        </div>
      </div>
    </div>
  );
}