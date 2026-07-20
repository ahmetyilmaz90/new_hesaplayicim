import { Helmet } from "react-helmet-async";
import "./staticpage.css";

export default function Gizlilik() {
  return (
    <div className="static-page">
      <Helmet>
        <title>Gizlilik Politikası | Hesaplayıcım</title>
        <meta
          name="description"
          content="Hesaplayıcım gizlilik politikası: kişisel verilerinizin nasıl toplandığı, kullanıldığı ve korunduğu hakkında bilgi edinin."
        />
      </Helmet>

      <h1 className="static-page__title">Gizlilik Politikası</h1>
      <p className="static-page__updated">Son güncelleme: Temmuz 2026</p>

      <div className="static-page__section">
        <h2>1. Topladığımız Bilgiler</h2>
        <p>
          Hesaplayıcım'a kayıt olduğunuzda kullanıcı adı, e-posta adresi ve
          şifreniz (şifrelenmiş olarak) tarafımızca saklanır. Oluşturduğunuz
          hesaplayıcılar ve kaydettiğiniz araçlar da hesabınızla ilişkilendirilir.
        </p>
      </div>

      <div className="static-page__section">
        <h2>2. Bilgilerinizi Nasıl Kullanıyoruz</h2>
        <ul>
          <li>Hesabınızın oluşturulması ve yönetilmesi</li>
          <li>Şifre sıfırlama gibi güvenlik işlemleri</li>
          <li>Platformun geliştirilmesi ve hizmet kalitesinin artırılması</li>
        </ul>
        <p>
          Bilgileriniz hiçbir şekilde üçüncü taraflara satılmaz veya
          pazarlama amacıyla paylaşılmaz.
        </p>
      </div>

      <div className="static-page__section">
        <h2>3. Çerezler</h2>
        <p>
          Platformumuz oturum yönetimi için çerezler kullanır. Detaylı bilgi
          için{" "}
          <a href="/cerez-politikasi" style={{ color: "var(--accent)" }}>
            Çerez Politikası
          </a>{" "}
          sayfamızı inceleyebilirsiniz.
        </p>
      </div>

      <div className="static-page__section">
        <h2>4. Veri Güvenliği</h2>
        <p>
          Şifreleriniz geri döndürülemez şekilde şifrelenerek saklanır.
          Verilerinizin güvenliği için gerekli teknik önlemler alınmaktadır.
        </p>
      </div>

      <div className="static-page__section">
        <h2>5. Haklarınız</h2>
        <p>
          Hesabınıza ait verilerin silinmesini veya güncellenmesini talep
          etme hakkına sahipsiniz. Bu tür talepleriniz için{" "}
          <a href="/iletisim" style={{ color: "var(--accent)" }}>
            İletişim
          </a>{" "}
          sayfamızdan bize ulaşabilirsiniz.
        </p>
      </div>
    </div>
  );
}