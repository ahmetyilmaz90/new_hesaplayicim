import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useAuth } from "../context/useAuth";
import { evaluateFormula } from "../utils/formulaSecurity";
import "./calculator.css";

// Bir sayıyı sadeleştirilmiş köklü ifadeye çevirir.
// kok(34) -> "√34" | kok(50) -> "5√2" | kok(25) -> "5"
function kok(n) {
  n = Math.round(n);
  if (n < 0) return "Tanımsız";
  if (n === 0) return "0";

  let outside = 1;
  let inside = n;

  for (let i = 2; i * i <= inside; i++) {
    while (inside % (i * i) === 0) {
      inside /= i * i;
      outside *= i;
    }
  }

  if (inside === 1) return String(outside);
  if (outside === 1) return `√${inside}`;
  return `${outside}√${inside}`;
}

function simplifyRoot(value) {
  if (typeof value !== "number" || !isFinite(value)) return value;
  if (value < 0) return "Tanımsız";

  const radicand = Math.round(value * value);
  return kok(radicand);
}

function parseList(raw) {
  return String(raw)
    .split(/[,\n]+/)
    .map((s) => s.trim())
    .filter((s) => s !== "")
    .map((s) => parseFloat(s))
    .filter((n) => !isNaN(n));
}

// "YYYY-MM-DD" formatındaki tarihi epoch'tan itibaren gün sayısına çevirir
function dateToDays(raw) {
  if (!raw) return 0;
  const ms = new Date(raw).getTime();
  if (isNaN(ms)) return 0;
  return Math.floor(ms / 86400000);
}

function toplam(list) {
  return list.reduce((a, b) => a + b, 0);
}

function ortalama(list) {
  return list.length ? toplam(list) / list.length : 0;
}

function varyans(list) {
  if (!list.length) return 0;
  const m = ortalama(list);
  return list.reduce((a, b) => a + (b - m) ** 2, 0) / list.length;
}

function sapma(list) {
  return Math.sqrt(varyans(list));
}

function enkucuk(list) {
  return list.length ? Math.min(...list) : 0;
}

function enbuyuk(list) {
  return list.length ? Math.max(...list) : 0;
}

function say(list) {
  return list.length;
}

function medyan(list) {
  if (!list.length) return 0;
  const sorted = [...list].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

function factorial(n) {
  n = Math.floor(n);
  if (n < 0) return NaN;
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

// Formül içinde kullanılabilecek fonksiyonlar — evaluateFormula'nın
// whitelist'iyle (ALLOWED_FUNCTIONS) birebir eşleşmeli.
const FORMULA_FUNCTIONS = {
  factorial, sqrt: Math.sqrt, pow: Math.pow, abs: Math.abs, round: Math.round,
  floor: Math.floor, ceil: Math.ceil, log: Math.log,
  toplam, ortalama, varyans, sapma, enkucuk, enbuyuk, say, medyan,
};

export default function Calculator() {
  const { id: rawId } = useParams();
  const id = String(rawId).split("-")[0];
  const { user } = useAuth();
  const [calculator, setCalculator] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [values, setValues] = useState({});
  const [result, setResult] = useState(null);
  const [calcError, setCalcError] = useState("");
  const [calculated, setCalculated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    async function fetchCalculator() {
      try {
        const res = await fetch(`/api/calculators/get.php?id=${id}`);
        const data = await res.json();
        if (data.success) {
          setCalculator(data.calculator);
        } else {
          setError(data.message || "Bir hata oluştu.");
        }
      } catch {
        setError("Sunucuya bağlanılamadı.");
      } finally {
        setLoading(false);
      }
    }
    fetchCalculator();
  }, [id]);

  useEffect(() => {
    if (!user) return;

    async function checkSaved() {
      try {
        const res = await fetch(`/api/calculators/check-saved.php?calculator_id=${id}`, {
          credentials: "include",
        });
        const data = await res.json();
        if (data.success) setSaved(data.saved);
      } catch {
        // sessizce geç
      }
    }
    checkSaved();
  }, [id, user]);

  async function toggleSave() {
    if (!user) return;
    setSaveLoading(true);
    try {
      const endpoint = saved ? "/api/calculators/unsave.php" : "/api/calculators/save.php";
      const res = await fetch(endpoint, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ calculator_id: id }),
      });
      const data = await res.json();
      if (data.success) setSaved((s) => !s);
    } catch {
      // sessizce geç
    } finally {
      setSaveLoading(false);
    }
  }

  function handleChange(variable, value) {
    setValues((prev) => ({ ...prev, [variable]: value }));
    setCalculated(false);
    setResult(null);
  }

  function calculate() {
    setCalcError("");
    setResult(null);

    const scope = {};
    for (const inp of calculator.inputs) {
      const raw = values[inp.variable] ?? "";
      if (inp.type === "number") {
        scope[inp.variable] = parseFloat(raw) || 0;
      } else if (inp.type === "list") {
        scope[inp.variable] = parseList(raw);
      } else if (inp.type === "select") {
        scope[inp.variable] = parseFloat(raw) || 0;
      } else if (inp.type === "date") {
        scope[inp.variable] = dateToDays(raw);
      } else {
        scope[inp.variable] = raw;
      }
    }

    try {
      // GÜVENLİK: formül artık `new Function`/`eval` ile değil, whitelist
      // tabanlı bir parser (formulaSecurity.js) ile hesaplanıyor. Formül
      // metninde sadece sayılar, tanımlı değişkenler, izin verilen
      // fonksiyon isimleri ve + - * / ^ ( ) , bulunabilir — başka hiçbir
      // JS sözdizimi (window erişimi, "=>", "." ile üye erişimi vb.)
      // bu ayrıştırıcıdan geçemez.
      const raw = evaluateFormula(calculator.formula, scope, FORMULA_FUNCTIONS);

      const display = calculator.result_type === "root" ? simplifyRoot(raw) : raw;

      setResult(display);
      setCalculated(true);
    } catch (e) {
      setCalcError("Hesaplama hatası: " + e.message);
    }
  }

  function resetForm() {
    setValues({});
    setResult(null);
    setCalcError("");
    setCalculated(false);
    setCopied(false);
  }

  function copyResult() {
    navigator.clipboard.writeText(String(result));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) return <div className="calc-loading"><div className="calc-spinner" /><span>Yükleniyor...</span></div>;
  if (error) return <div className="calc-error-page"><span>⚠️ {error}</span></div>;

  return (
    <div className="calc-page">
      <Helmet>
        <title>{calculator.meta_title || `${calculator.title} Hesapla | Hesaplayıcım`}</title>
        <meta
          name="description"
          content={calculator.meta_description || calculator.description || ''}
        />
        <link
          rel="canonical"
          href={`https://hesaplayicim.com/araclar/${calculator.id}${calculator.slug ? `-${calculator.slug}` : ''}`}
        />
      </Helmet>

      <div className="calc-header-bar">
        <div className="calc-header-inner">
          <div className="calc-header-row">
            <h1 className="calc-title">{calculator.title}</h1>
            {user && (
              <button
                className={`calc-save-btn${saved ? " saved" : ""}`}
                onClick={toggleSave}
                disabled={saveLoading}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
                </svg>
                {saved ? "Kaydedildi" : "Kaydet"}
              </button>
            )}
          </div>
          {calculator.username && (
            <p className="calc-creator">Oluşturan: <span className="calc-creator-name">@{calculator.username}</span></p>
          )}
          {calculator.description && (
            <p className="calc-desc">{calculator.description}</p>
          )}
        </div>
      </div>

      <div className="calc-main">
        <div className="calc-left">
          <div className="calc-card">
            {calculator.inputs.map((inp) => (
              <div className="calc-field" key={inp.variable}>
                <label className="calc-label">{inp.label}</label>
                {inp.type === "select" ? (
                  <select
                    className="calc-input"
                    value={values[inp.variable] ?? ""}
                    onChange={(e) => handleChange(inp.variable, e.target.value)}
                  >
                    <option value="">Seçin</option>
                    {inp.options.map((o) => (
                      <option key={o.label} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                ) : inp.type === "list" ? (
                  <textarea
                    className="calc-input calc-textarea"
                    placeholder="ör. 3, 5, 8, 10"
                    rows={3}
                    value={values[inp.variable] ?? ""}
                    onChange={(e) => handleChange(inp.variable, e.target.value)}
                  />
                ) : (
                  <input
                    className="calc-input"
                    type={inp.type}
                    placeholder={`${inp.label} girin`}
                    value={values[inp.variable] ?? ""}
                    onChange={(e) => handleChange(inp.variable, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        calculate();
                      }
                    }}
                  />
                )}
              </div>
            ))}

            <div className="calc-btn-group">
              <button className="calc-btn" onClick={calculate}>
                <span>Hesapla</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </button>
              <button className="calc-btn-reset" onClick={resetForm}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                <span>Sıfırla</span>
              </button>
            </div>

            {calcError && <div className="calc-error">{calcError}</div>}
          </div>
        </div>

        <div className="calc-right">
          <div className={`calc-result-box${calculated ? " visible" : ""}`}>
            <div className="calc-result-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
            </div>
            <div className="calc-result-label">{calculator.result_label}</div>
            <div className="calc-result-value">{result}</div>
            {calculated && (
              <button className="calc-copy-btn" onClick={copyResult}>
                {copied ? (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                    Kopyalandı
                  </>
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
                    Kopyala
                  </>
                )}
              </button>
            )}
          </div>

          <div className="calc-formula-box">
            <div className="calc-formula-title">Formül</div>
            <div className="calc-formula-text">{calculator.formula}</div>
          </div>
        </div>
      </div>
    </div>
  );
}