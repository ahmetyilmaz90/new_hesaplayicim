import { Helmet } from "react-helmet-async";
import "./staticpage.css";

export default function CerezPolitikasi() {
  return (
    <div className="static-page">
      <Helmet>
        <title>Çerez Politikası | Hesaplayıcım</title>
        <meta
          name="description"
          content="Hesaplayıcım'da kullanılan çerezler ve bu çerezlerin amacı hakkında bilgi edinin."
        />
      </Helmet>

      <h1 className="static-page__title">Çerez Politikası</h1>
      <p className="static-page__updated">Son güncelleme: Temmuz 2026</p>

      <div className="static-page__section">
        <h2>Çerez Nedir?</h2>
        <p>
          Çerezler, bir web sitesini ziyaret ettiğinizde tarayıcınıza
          kaydedilen küçük metin dosyalarıdır. Oturumunuzu hatırlamamızı ve
          size daha iyi bir deneyim sunmamızı sağlar.
        </p>
      </div>

      <div className="static-page__section">
        <h2>Kullandığımız Çerez Türleri</h2>
        <ul>
          <li>
            <strong>Zorunlu çerezler:</strong> Giriş yapmış kalmanızı ve
            oturumunuzun güvenli şekilde yönetilmesini sağlar.
          </li>
        </ul>
        <p>
          Şu an için platformumuzda pazarlama veya analiz amaçlı üçüncü
          taraf çerezleri kullanılmamaktadır.
        </p>
      </div>

      <div className="static-page__section">
        <h2>Çerezleri Nasıl Kontrol Edebilirsiniz?</h2>
        <p>
          Tarayıcı ayarlarınızdan çerezleri silebilir veya engelleyebilirsiniz.
          Ancak zorunlu çerezleri engellemeniz durumunda oturum açma gibi
          bazı özellikler düzgün çalışmayabilir.
        </p>
      </div>
    </div>
  );
}