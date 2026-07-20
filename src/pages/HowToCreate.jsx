import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import './staticpage.css'; // diğer statik sayfalarla paylaşılan CSS

function HowToCreate() {
  const [lightboxImage, setLightboxImage] = useState(null);

  const steps = [
    {
      no: 1,
      title: 'Hesap Oluştur veya Giriş Yap',
      description:
        'Hesaplayıcı oluşturabilmek için önce ücretsiz bir hesap oluşturman gerekiyor ki hesaplayıcını kaydedebilelim. Zaten üyeysen giriş yapman yeterli.',
      images: [
        { src: '/how-to/step1-giris-kayit.webp', alt: 'Giriş Yap ve Kayıt Ol butonları' },
      ],
    },
    {
      no: 2,
      title: '"Hesaplayıcı Oluştur" Butonuna Tıkla',
      description:
        'Giriş yaptıktan sonra üst menüden "Hesaplayıcı Oluştur" butonuna tıklayarak oluşturma ekranına geçebilirsin.',
      images: [
        { src: '/how-to/step2-hesaplayici-olustur-tikla.webp', alt: 'Üst menüde Hesaplayıcı Oluştur bağlantısı' },
      ],
    },
    {
      no: 3,
      title: 'Temel Bilgileri Gir',
      description:
        'Hesaplayıcına bir başlık ve bir açıklama yazıp kategorisini seç. Bunlar hesaplayıcının keşfet sayfasında, kaydedilenlerde, hesaplayıcılarımda ve arama sonuçlarında nasıl görüneceğini belirleyen önemli bilgilerdir.',
      images: [
        { src: '/how-to/step3-temel-bilgiler.webp', alt: 'Başlık, açıklama ve kategori alanları' },
      ],
    },
    {
      no: 4,
      title: 'Alanlarını Ekle',
      description:
        'Kullanıcıların değer gireceği alanları oluştur. 4 farklı alan tipi seçebilirsin: Sayı, Veri Listesi (birden fazla değer), Şıklı Seçim ve Tarih. Daha sonra alanın etiketini ve bu veriyi formülde hangi adla kullanacaksan o adı, yani "Değişken Adı" gir.',
      images: [
        { src: '/how-to/step4-alanlar.webp', alt: 'Alan tipi, etiket ve formüldeki adı ayarları' },
      ],
    },
    {
      no: 5,
      title: 'Formülünü Yaz',
      description:
        'Değişkenlerinin üzerine basarak formülde istediğin yere koy. Toplam, ortalama, varyans, standart sapma, en kucuk, en buyuk, eleman sayısı ve medyan gibi hazır fonksiyonları kullanabilir, ayrıca √, xʸ, |x|, ⌊x⌋, ⌈x⌉, n!, π gibi matematiksel işlemlere "Matematiksel ifadeler için tıklayın" panelinden ulaşabilirsin.',
      images: [
        { src: '/how-to/step5a-formul-degisken-ekleme.webp', alt: 'Değişkeni formüle ekleme' },
        { src: '/how-to/step5b-matematiksel-ifadeler.webp', alt: 'Matematiksel ifadeler paneli' },
      ],
    },
    {
      no: 6,
      title: 'Sonuç Tipini Belirle',
      description:
        'Hesaplama sonucunun nasıl gösterileceğini seç: normal sayı ya da köklü ifade gibi özel gösterim biçimleri arasından seçim yapabilirsin.',
      images: [
        { src: '/how-to/step6-sonuc-tipi.webp', alt: 'Köklü ifade olarak gösterme seçeneği' },
      ],
    },
    {
      no: 7,
      title: 'Yayınla ve Paylaş',
      description:
        'Her şey hazır olduğunda hesaplayıcını yayınla. Artık "Keşfet" sayfasında ve senin "Hesaplayıcılarım" kısmında görünecek.',
      images: [
        { src: '/how-to/step7a-yayinlanmis-hali.webp', alt: 'Yayınlanan hesaplayıcının detay sayfası' },
        { src: '/how-to/step7b-hesaplayicilarim.webp', alt: 'Hesaplayıcılarım sayfası' },
        { src: '/how-to/step7c-kesfet.webp', alt: 'Keşfet sayfasında görünen hesaplayıcı' },
      ],
    },
  ];

  // Lightbox açıkken Escape'e basınca kapat, arka plan scroll'unu kilitle
  useEffect(() => {
    if (!lightboxImage) return;

    function handleEscape(e) {
      if (e.key === 'Escape') setLightboxImage(null);
    }

    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [lightboxImage]);

  return (
    <>
      <Helmet>
        <title>Hesaplayıcı Nasıl Oluşturulur? | Hesaplayıcım</title>
        <meta
          name="description"
          content="Hesaplayıcım'da kendi özel hesaplayıcını adım adım nasıl oluşturacağını öğren. Formül yazımı, girdi türleri ve yayınlama süreci hakkında rehber."
        />
      </Helmet>

      <div className="static-page">
        <div className="static-page-content">
          <h1>Hesaplayıcı Nasıl Oluşturulur?</h1>

          <p className="how-to-intro">
            Hesaplayıcım'da kendi ihtiyacına özel bir hesaplayıcı oluşturmak
            sadece birkaç dakika sürer. Aşağıdaki adımları takip ederek sen de
            hemen başlayabilirsin.
          </p>

          <div className="how-to-steps">
            {steps.map((step) => (
              <div className="how-to-step" key={step.no}>
                <div className="how-to-step-number">{step.no}</div>
                <div className="how-to-step-content">
                  <h2>{step.title}</h2>
                  <p>{step.description}</p>

                  <div
                    className={`how-to-image-group ${
                      step.images.length > 1 ? 'how-to-image-group--multi' : ''
                    }`}
                  >
                    {step.images.map((img) => (
                      <button
                        key={img.src}
                        type="button"
                        className="how-to-image-btn"
                        onClick={() => setLightboxImage(img)}
                        aria-label={`${img.alt} - büyütmek için tıkla`}
                      >
                        <img
                          src={img.src}
                          alt={img.alt}
                          loading="lazy"
                          className="how-to-image"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="how-to-cta">
            <h2>Hazır mısın?</h2>
            <p>Şimdi kendi hesaplayıcını oluşturmaya başla!</p>
            <Link to="/olustur" className="how-to-cta-button">
              Hemen Oluştur
            </Link>
          </div>
        </div>
      </div>

      {lightboxImage && (
        <div
          className="how-to-lightbox"
          onClick={() => setLightboxImage(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            className="how-to-lightbox-close"
            onClick={() => setLightboxImage(null)}
            aria-label="Kapat"
          >
            ✕
          </button>
          <img
            src={lightboxImage.src}
            alt={lightboxImage.alt}
            className="how-to-lightbox-image"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}

export default HowToCreate;