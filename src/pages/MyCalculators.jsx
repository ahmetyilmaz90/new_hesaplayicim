import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import "./explore.css";
import "./mycalculators.css";

function calcPath(calc) {
  return calc.slug ? `${calc.id}-${calc.slug}` : `${calc.id}`;
}

export default function MyCalculators() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState("created"); // "created" | "saved"
  const [calculators, setCalculators] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);

  useEffect(() => {
    if (!user) return;

    async function fetchData() {
      setLoading(true);
      setError("");
      try {
        const endpoint = tab === "created" ? "/api/calculators/my.php" : "/api/calculators/saved.php";
        const res = await fetch(endpoint, { credentials: "include" });
        const data = await res.json();
        if (data.success) {
          setCalculators(data.calculators);
        } else {
          setError(data.message || "Bir hata oluştu.");
        }
      } catch {
        setError("Sunucuya bağlanılamadı.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [user, tab]);

  if (authLoading) {
    return (
      <div className="explore-loading">
        <div className="explore-spinner" />
        <span>Yükleniyor...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mycalc-page">
        <div className="mycalc-guest">
          <h2>Hesaplayıcılarını görmek için giriş yapmalısın</h2>
          <p>Oluşturduğun ve kaydettiğin hesaplayıcıları burada yönetebilirsin.</p>
          <button className="mycalc-login-btn" onClick={() => navigate("/giris")}>
            Giriş Yap
          </button>
        </div>
      </div>
    );
  }

  async function handleDelete(e, id) {
    e.stopPropagation();
    if (!confirm("Bu hesaplayıcıyı silmek istediğine emin misin?")) return;

    setActionId(id);
    try {
      const res = await fetch("/api/calculators/delete.php", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.success) {
        setCalculators((prev) => prev.filter((c) => c.id !== id));
      } else {
        alert(data.message || "Silme başarısız.");
      }
    } catch {
      alert("Sunucuya bağlanılamadı.");
    } finally {
      setActionId(null);
    }
  }

  async function handleUnsave(e, id) {
    e.stopPropagation();
    setActionId(id);
    try {
      const res = await fetch("/api/calculators/unsave.php", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ calculator_id: id }),
      });
      const data = await res.json();
      if (data.success) {
        setCalculators((prev) => prev.filter((c) => c.id !== id));
      } else {
        alert(data.message || "İşlem başarısız.");
      }
    } catch {
      alert("Sunucuya bağlanılamadı.");
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className="explore-page">
      <div className="explore-header">
        <div className="explore-header-inner">
          <h1 className="explore-title">Hesaplayıcılarım</h1>
          <p className="explore-subtitle">Oluşturduğun ve kaydettiğin hesaplayıcıları buradan yönetebilirsin.</p>

          <div className="mycalc-tabs">
            <button
              className={`mycalc-tab${tab === "created" ? " active" : ""}`}
              onClick={() => setTab("created")}
            >
              Oluşturduklarım
            </button>
            <button
              className={`mycalc-tab${tab === "saved" ? " active" : ""}`}
              onClick={() => setTab("saved")}
            >
              Kaydettiklerim
            </button>
          </div>
        </div>
      </div>

      <div className="explore-body">
        <div className="explore-inner">
          {loading && (
            <div className="explore-loading">
              <div className="explore-spinner" />
              <span>Yükleniyor...</span>
            </div>
          )}

          {error && <div className="explore-error">⚠️ {error}</div>}

          {!loading && !error && calculators.length === 0 && (
            <div className="explore-empty">
              {tab === "created" ? (
                <>
                  <p>Henüz hesaplayıcı oluşturmadın.</p>
                  <button className="mycalc-create-btn" onClick={() => navigate("/olustur")}>
                    Hesaplayıcı Oluştur
                  </button>
                </>
              ) : (
                <>
                  <p>Henüz hesaplayıcı kaydetmedin.</p>
                  <button className="mycalc-create-btn" onClick={() => navigate("/kesfet")}>
                    Keşfet
                  </button>
                </>
              )}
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
                  <div className="mycalc-card-footer">
                    <span className="calc-card-link">Hesapla →</span>
                    {tab === "created" ? (
                      <button
                        className="mycalc-delete-btn"
                        onClick={(e) => handleDelete(e, calc.id)}
                        disabled={actionId === calc.id}
                      >
                        {actionId === calc.id ? "Siliniyor..." : "Sil"}
                      </button>
                    ) : (
                      <button
                        className="mycalc-delete-btn"
                        onClick={(e) => handleUnsave(e, calc.id)}
                        disabled={actionId === calc.id}
                      >
                        {actionId === calc.id ? "Kaldırılıyor..." : "Kaldır"}
                      </button>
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