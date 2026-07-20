import { Helmet } from "react-helmet-async";
import "./staticpage.css";

export default function KullaniciSozlesmesi() {
  return (
    <div className="static-page">
      <Helmet>
        <title>Kullanıcı Sözleşmesi | Hesaplayıcım</title>
        <meta
          name="description"
          content="Hesaplayıcım platformunu kullanırken uymanız gereken kurallar ve şartlar hakkında bilgi edinin."
        />
      </Helmet>

      <h1 className="static-page__title">Kullanıcı Sözleşmesi</h1>
      <p className="static-page__updated">Son güncelleme: Temmuz 2026</p>

      <div className="static-page__section">
        <h2>1. Kabul</h2>
        <p>
          Hesaplayıcım'a kayıt olarak veya platformu kullanarak bu sözleşme
          şartlarını kabul etmiş sayılırsınız.
        </p>
      </div>

      <div className="static-page__section">
        <h2>2. Hizmetin Kapsamı</h2>
        <p>
          Hesaplayıcım, kullanıcıların hazır hesaplayıcıları kullanabildiği ve
          kendi hesaplayıcılarını oluşturup paylaşabildiği ücretsiz bir
          platformdur.
        </p>
      </div>

      <div className="static-page__section">
        <h2>3. Kullanıcı Sorumlulukları</h2>
        <ul>
          <li>Oluşturduğunuz hesaplayıcıların içeriğinden siz sorumlusunuz.</li>
          <li>Yanıltıcı, zararlı veya yasa dışı içerik paylaşamazsınız.</li>
          <li>Hesap bilgilerinizin güvenliğinden siz sorumlusunuz. 3.Taraflar ile paylaşma durumunda Hesaplayicim sorumlu tutulamaz.</li>
          <li>Başkalarının fikri mülkiyet haklarını ihlal edemezsiniz.</li>
        </ul>
      </div>

      <div className="static-page__section">
        <h2>4. İçerik Kaldırma / Değiştirme</h2>
        <p>
          Oluşturduğunuz hesaplayıcılardaki yazım yanlışları denetlenir ve size bilgi verilerek değiştirilebilir.
          Ayrıca sözleşme şartlarını ihlal eden içerikler veya hesaplar tarafımızca önceden bildirim yapılmaksızın kaldırılabilir.
        </p>
      </div>

      <div className="static-page__section">
        <h2>5. Sorumluluk Reddi</h2>
        <p>
          Hesaplayıcım üzerindeki araçlar kullanıcılar tarafından
          oluşturulmaktadır. Hesaplama sonuçlarının doğruluğu garanti
          edilmez; kritik kararlar (finansal, tıbbi vb.) için sonuçları
          bağımsız olarak doğrulamanız önerilir.
        </p>
      </div>

      <div className="static-page__section">
        <h2>6. Değişiklikler</h2>
        <p>
          Bu sözleşme zaman zaman güncellenebilir. Güncel sürüm her zaman bu
          sayfada yayınlanır.
        </p>
      </div>
    </div>
  );
}