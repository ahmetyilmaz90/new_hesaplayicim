import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import "./explore.css";

const CATEGORIES = ["Matematik", "İstatistik", "Sağlık", "Ticaret", "Geometri", "Fizik", "Zaman", "Özel"];

function calcPath(calc) {
  return calc.slug ? `${calc.id}-${calc.slug}` : `${calc.id}`;
}

export default function Explore() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [calculators, setCalculators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("kategori") || "");
  const [trigger, setTrigger] = useState(0);

    useEffect(() => {
    async function fetchCalculators() {
        setLoading(true);
        setError("");
        try {
        const params = new URLSearchParams();
        if (category) params.set("category", category);
        if (search) params.set("search", search);
        const res = await fetch(`/api/calculators/list.php?${params}`);
        const data = await res.json();
        if (data.success) {
            setCalculators(data.calculators);
        } else {
            setError("Bir hata oluştu.");
        }
        } catch {
        setError("Sunucuya bağlanılamadı.");
        } finally {
        setLoading(false);
        }
    }
    fetchCalculators();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [category, trigger]);

  function handleSearch(e) {
    e.preventDefault();
    setTrigger((v) => v + 1);
  }

  return (
    <div className="explore-page">
      <Helmet>
        <title>Hesaplayıcıları Keşfet | Hesaplayıcım</title>
        <meta
          name="description"
          content="Topluluk tarafından oluşturulan yüzlerce hesaplayıcıyı keşfet. Matematik, istatistik, sağlık, finans ve daha fazlası için ücretsiz araçlar."
        />
        <link rel="canonical" href="https://hesaplayicim.com/kesfet" />
      </Helmet>

      <div className="explore-header">
        <div className="explore-header-inner">
          <h1 className="explore-title">Keşfet</h1>
          <p className="explore-subtitle">Topluluk tarafından oluşturulan hesaplayıcıları keşfet.</p>

          <form className="explore-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Hesaplayıcı ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit">Ara</button>
          </form>
        </div>
      </div>

      <div className="explore-body">
        <div className="explore-inner">
          <div className="category-bar">
            <button
              className={`cat-btn${category === "" ? " active" : ""}`}
              onClick={() => setCategory("")}
            >
              Tümü
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`cat-btn${category === cat ? " active" : ""}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading && (
            <div className="explore-loading">
              <div className="explore-spinner" />
              <span>Yükleniyor...</span>
            </div>
          )}

          {error && <div className="explore-error">⚠️ {error}</div>}

          {!loading && !error && calculators.length === 0 && (
            <div className="explore-empty">
              <p>Henüz hesaplayıcı bulunamadı.</p>
            </div>
          )}

          {!loading && !error && calculators.length > 0 && (
            <div className="explore-grid">
              {calculators.map((calc) => (
                <div
                  key={calc.id}
                  className="calc-card-item"
                  onClick={() => navigate(`/araclar/${calcPath(calc)}`)}
                >
                  {calc.category && (
                    <span className="calc-card-badge">{calc.category}</span>
                  )}
                  <h3 className="calc-card-title">{calc.title}</h3>
                  {calc.description && (
                    <p className="calc-card-desc">{calc.description}</p>
                  )}
                  <div className="calc-card-footer">
                    <span className="calc-card-link">Hesapla →</span>
                    {calc.username && (
                      <span className="calc-card-author">@{calc.username}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}