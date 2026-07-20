import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { evaluateFormula } from "../utils/formulaSecurity";
import "./create.css";
import "./calculator.css";

const CATEGORIES = ["Matematik", "İstatistik", "Sağlık", "Ticaret", "Geometri", "Fizik", "Zaman", "Özel"];

const INPUT_TYPES = [
  { value: "number", label: "Sayı" },
  { value: "list", label: "Veri Listesi" },
  { value: "select", label: "Şıklı Seçim" },
  { value: "date", label: "Tarih" },
];

const MATH_REF = [
  { name: "Karekök",          desc: "√x",    insert: "sqrt()"      },
  { name: "Üs Alma",          desc: "xʸ",    insert: "pow(,)"      },
  { name: "Mutlak Değer",     desc: "|x|",   insert: "abs()"       },
  { name: "Yuvarlama",        desc: "⌊x⌉",   insert: "round()"     },
  { name: "Aşağı Yuvarlama",  desc: "⌊x⌋",   insert: "floor()"     },
  { name: "Yukarı Yuvarlama", desc: "⌈x⌉",   insert: "ceil()"      },
  { name: "Logaritma",        desc: "log x", insert: "log()"       },
  { name: "Faktöriyel",       desc: "x!",    insert: "factorial()" },
  { name: "Pi Sayısı",        desc: "π",     insert: "pi"          },
  { name: "Toplam",           desc: "Σx",    insert: "toplam()"    },
  { name: "Ortalama",         desc: "x̄",     insert: "ortalama()"  },
  { name: "Varyans",          desc: "σ²",    insert: "varyans()"   },
  { name: "Standart Sapma",   desc: "σ",     insert: "sapma()"     },
  { name: "En Küçük",         desc: "min",   insert: "enkucuk()"   },
  { name: "En Büyük",         desc: "max",   insert: "enbuyuk()"   },
  { name: "Eleman Sayısı",    desc: "n",     insert: "say()"       },
  { name: "Medyan",           desc: "x̃",     insert: "medyan()"    },
];

// --- Önizleme hesaplama motoru (Calculator.jsx ile aynı mantık) ---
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

function dateToDays(raw) {
  if (!raw) return 0;
  const ms = new Date(raw).getTime();
  if (isNaN(ms)) return 0;
  return Math.floor(ms / 86400000);
}

function toplam(list) { return list.reduce((a, b) => a + b, 0); }
function ortalama(list) { return list.length ? toplam(list) / list.length : 0; }
function varyans(list) {
  if (!list.length) return 0;
  const m = ortalama(list);
  return list.reduce((a, b) => a + (b - m) ** 2, 0) / list.length;
}
function sapma(list) { return Math.sqrt(varyans(list)); }
function enkucuk(list) { return list.length ? Math.min(...list) : 0; }
function enbuyuk(list) { return list.length ? Math.max(...list) : 0; }
function say(list) { return list.length; }
function medyan(list) {
  if (!list.length) return 0;
  const sorted = [...list].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}
function factorial(n) {
  n = Math.floor(n);
  if (n < 0) return NaN;
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

const FORMULA_FUNCTIONS = {
  factorial, sqrt: Math.sqrt, pow: Math.pow, abs: Math.abs, round: Math.round,
  floor: Math.floor, ceil: Math.ceil, log: Math.log,
  toplam, ortalama, varyans, sapma, enkucuk, enbuyuk, say, medyan,
};

function generateId() {
  return "_" + Math.random().toString(36).slice(2, 9);
}

export default function Create() {
  const navigate = useNavigate();
  const formulaRef = useRef(null);
  const [cursorPos, setCursorPos] = useState(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [inputs, setInputs] = useState([
    { id: generateId(), label: "", variable: "", type: "number", options: [] },
  ]);
  const [formula, setFormula] = useState("");
  const [resultAsRoot, setResultAsRoot] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [showRef, setShowRef] = useState(false);

  // Önizleme
  const [showPreview, setShowPreview] = useState(false);
  const [previewValues, setPreviewValues] = useState({});
  const [previewResult, setPreviewResult] = useState(null);
  const [previewCalculated, setPreviewCalculated] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [previewWarning, setPreviewWarning] = useState("");

  // cursorPos set edildiğinde imleci doğru yere koy
  useEffect(() => {
    if (cursorPos !== null && formulaRef.current) {
      formulaRef.current.focus();
      formulaRef.current.setSelectionRange(cursorPos, cursorPos);
      setCursorPos(null);
    }
  }, [cursorPos]);

  function addInput() {
    setInputs((prev) => [
      ...prev,
      { id: generateId(), label: "", variable: "", type: "number", options: [] },
    ]);
  }

  function removeInput(id) {
    setInputs((prev) => prev.filter((inp) => inp.id !== id));
  }

  function updateInput(id, field, value) {
    setInputs((prev) =>
      prev.map((inp) => (inp.id === id ? { ...inp, [field]: value } : inp))
    );
  }

  function updateInputType(id, type) {
    setInputs((prev) =>
      prev.map((inp) => {
        if (inp.id !== id) return inp;
        // Şıklı Seçim'e geçince en az 2 boş seçenek hazırla
        if (type === "select" && inp.options.length === 0) {
          return {
            ...inp,
            type,
            options: [
              { label: "", value: "" },
              { label: "", value: "" },
            ],
          };
        }
        return { ...inp, type };
      })
    );
  }

  function addOption(inputId) {
    setInputs((prev) =>
      prev.map((inp) =>
        inp.id === inputId
          ? { ...inp, options: [...inp.options, { label: "", value: "" }] }
          : inp
      )
    );
  }

  function removeOption(inputId, optIndex) {
    setInputs((prev) =>
      prev.map((inp) =>
        inp.id === inputId
          ? { ...inp, options: inp.options.filter((_, i) => i !== optIndex) }
          : inp
      )
    );
  }

  function updateOption(inputId, optIndex, field, value) {
    setInputs((prev) =>
      prev.map((inp) =>
        inp.id === inputId
          ? {
              ...inp,
              options: inp.options.map((o, i) =>
                i === optIndex ? { ...o, [field]: value } : o
              ),
            }
          : inp
      )
    );
  }

  // İmleç konumuna ekleme yapar, fonksiyonlarda imleci parantez içine konumlandırır
  function insertIntoFormula(text) {
    if (!text) return;
    const textarea = formulaRef.current;
    const start = textarea ? textarea.selectionStart : formula.length;
    const end = textarea ? textarea.selectionEnd : formula.length;
    const newFormula = formula.slice(0, start) + text + formula.slice(end);

    let newPos;
    if (text.endsWith("()")) {
      newPos = start + text.length - 1; // sqrt(|)
    } else if (text.includes("(,)")) {
      newPos = start + text.indexOf("(,)") + 1; // pow(|,)
    } else {
      newPos = start + text.length;
    }

    setFormula(newFormula);
    setCursorPos(newPos);
  }

  function validate() {
    const errs = {};
    if (!title.trim()) errs.title = "Başlık gerekli.";
    if (!description.trim()) errs.description = "Açıklama gerekli.";
    if (!category.trim()) errs.category = "Kategori seçimi gerekli.";
    if (!formula.trim()) errs.formula = "Formül gerekli.";

    inputs.forEach((inp, i) => {
      if (!inp.label.trim()) errs[`label_${i}`] = "Etiket gerekli.";
      if (!inp.variable.trim()) {
        errs[`var_${i}`] = "Değişken adı gerekli.";
      } else if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(inp.variable)) {
        errs[`var_${i}`] = "Sadece harf, rakam ve _ kullanın.";
      }

      if (inp.type === "select") {
        const filled = inp.options.filter(
          (o) => o.label.trim() && o.value !== "" && !isNaN(Number(o.value))
        );
        if (filled.length < 2) {
          errs[`opt_${i}`] = "En az 2 geçerli seçenek girin (etiket + sayısal değer).";
        }
      }
    });

    const vars = inputs.map((i) => i.variable.trim()).filter(Boolean);
    const dupes = vars.filter((v, i) => vars.indexOf(v) !== i);
    dupes.forEach((d) => {
      inputs.forEach((inp, i) => {
        if (inp.variable.trim() === d) errs[`var_${i}`] = "Değişken adı tekrar ediyor.";
      });
    });

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function openPreview() {
    const hasFormula = formula.trim();
    const validInputs = inputs.filter((inp) => inp.variable.trim());

    if (!hasFormula || validInputs.length === 0) {
      setPreviewWarning("Önizleme için önce en az bir alan ve formül girmelisiniz.");
      setShowPreview(true);
      return;
    }

    setPreviewWarning("");
    setPreviewValues({});
    setPreviewResult(null);
    setPreviewCalculated(false);
    setPreviewError("");
    setShowPreview(true);
  }

  function handlePreviewChange(variable, value) {
    setPreviewValues((prev) => ({ ...prev, [variable]: value }));
    setPreviewCalculated(false);
    setPreviewResult(null);
  }

  function calculatePreview() {
    setPreviewError("");
    setPreviewResult(null);

    const scope = {};
    for (const inp of inputs) {
      if (!inp.variable.trim()) continue;
      const raw = previewValues[inp.variable] ?? "";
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
      const raw = evaluateFormula(formula, scope, FORMULA_FUNCTIONS);
      const display = resultAsRoot ? simplifyRoot(raw) : raw;
      setPreviewResult(display);
      setPreviewCalculated(true);
    } catch (e) {
      setPreviewError("Hesaplama hatası: " + e.message);
    }
  }

  async function handleSubmit() {
    if (!validate()) return;
    setLoading(true);
    setSuccessMsg("");

    const payload = {
      title: title.trim(),
      description: description.trim(),
      category: category,
      inputs: inputs.map(({ label, variable, type, options }) => ({
        label: label.trim(),
        variable: variable.trim(),
        type,
        options:
          type === "select"
            ? options
                .filter((o) => o.label.trim())
                .map((o) => ({ label: o.label.trim(), value: Number(o.value) }))
            : [],
      })),
      formula: formula.trim(),
      result_label: "Sonuç",
      result_type: resultAsRoot ? "root" : "normal",
    };

    try {
      const res = await fetch("/api/calculators/create.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg("Araç oluşturuldu! Yönlendiriliyorsunuz...");
        const path = data.slug ? `${data.id}-${data.slug}` : `${data.id}`;
        setTimeout(() => navigate(`/araclar/${path}`), 2000);
      } else {
        setErrors({ submit: data.message || "Bir hata oluştu." });
      }
    } catch {
      setErrors({ submit: "Sunucuya bağlanılamadı." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="create-page">
      <Helmet>
        <title>Hesaplayıcı Oluştur | Hesaplayıcım</title>
        <meta
          name="description"
          content="Kendi formülünü tanımla, alanlarını ekle ve ücretsiz hesaplayıcını oluştur. Dakikalar içinde yayınla ve topluluğa aç."
        />
      </Helmet>

      <div className="create-container">
        <div className="create-header">
          <h1>Hesaplayıcı Oluştur</h1>
          <p>Formül tanımla, alanlar ekle, paylaş.</p>
        </div>

        <div className="create-form">
          <div className={`form-group${errors.title ? " has-error" : ""}`}>
            <label>Başlık <span className="required-mark">*</span></label>
            <input
              type="text"
              placeholder="ör. KDV Hesaplama"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={80}
            />
            {errors.title && <span className="error-msg">{errors.title}</span>}
          </div>

          <div className={`form-group${errors.description ? " has-error" : ""}`}>
            <label>AÇIKLAMA <span className="required-mark">*</span></label>
            <textarea
              placeholder="Bu hesaplayıcı ne işe yarar?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              minLength={50}
              maxLength={300}
            />
            {errors.description && <span className="error-msg">{errors.description}</span>}
          </div>

          <div className={`form-group${errors.category ? " has-error" : ""}`}>
            <label>KATEGORİ <span className="required-mark">*</span></label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Seçin</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            {errors.category && <span className="error-msg">{errors.category}</span>}
          </div>

          <div className="section-block">
            <div className="section-head">
              <h2>Alanlar <span className="required-mark">*</span></h2>
              <button className="btn-add" onClick={addInput}>+ Alan Ekle</button>
            </div>

            {inputs.length === 0 && (
              <p className="empty-hint">Henüz alan yok. "Alan Ekle" ile başlayın.</p>
            )}

            <div className="inputs-list">
              {inputs.map((inp, i) => (
                <div className="input-card" key={inp.id}>
                  <div className="input-card-header">
                    <span className="input-index">#{i + 1}</span>
                    {inputs.length > 1 && (
                      <button
                        className="btn-remove"
                        onClick={() => removeInput(inp.id)}
                        title="Alanı sil"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  <div className="input-card-body">
                    <div className="form-group">
                      <label>TİP</label>
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          flexWrap: "wrap",
                        }}
                      >
                        {INPUT_TYPES.map((t) => {
                          const active = inp.type === t.value;
                          return (
                            <button
                              type="button"
                              key={t.value}
                              onClick={() => updateInputType(inp.id, t.value)}
                              style={{
                                padding: "8px 14px",
                                borderRadius: "8px",
                                border: `1px solid ${active ? "var(--accent)" : "var(--border)"}`,
                                background: active ? "var(--accent)" : "transparent",
                                color: active ? "#fff" : "var(--muted)",
                                fontSize: "0.85rem",
                                fontWeight: 600,
                                cursor: "pointer",
                                transition: "all 0.15s ease",
                              }}
                            >
                              {t.label}
                            </button>
                          );
                        })}
                      </div>
                      {inp.type === "list" && (
                        <p
                          style={{
                            fontSize: "0.8rem",
                            color: "var(--muted)",
                            marginTop: "6px",
                          }}
                        >
                          Kullanıcı bu alana virgülle ayrılmış sayılar girecek (örn: 3, 5, 8, 10) — varyans, ortalama gibi istatistiksel hesaplamalarda kullanılır.
                        </p>
                      )}
                      {inp.type === "select" && (
                        <p
                          style={{
                            fontSize: "0.8rem",
                            color: "var(--muted)",
                            marginTop: "6px",
                          }}
                        >
                          Her seçeneğe bir etiket (kullanıcının göreceği) ve bir sayısal değer (formülde kullanılacak) tanımlayın.
                        </p>
                      )}
                      {inp.type === "date" && (
                        <p
                          style={{
                            fontSize: "0.8rem",
                            color: "var(--muted)",
                            marginTop: "6px",
                          }}
                        >
                          Kullanıcı bu alana bir tarih seçecek. Formülde bu değişken, tarihin gün sayısı olarak kullanılır. (epoch'tan itibaren gün)
                        </p>
                      )}
                    </div>

                    <div className={`form-group${errors[`label_${i}`] ? " has-error" : ""}`}>
                      <label>ETİKET</label>
                      <input
                        type="text"
                        placeholder="ör. Fiyat"
                        value={inp.label}
                        onChange={(e) => updateInput(inp.id, "label", e.target.value)}
                      />
                      {errors[`label_${i}`] && (
                        <span className="error-msg">{errors[`label_${i}`]}</span>
                      )}
                    </div>

                    <div className={`form-group${errors[`var_${i}`] ? " has-error" : ""}`}>
                      <label>DEĞİŞKEN ADI</label>
                      <input
                        type="text"
                        placeholder="ör. fiyat"
                        value={inp.variable}
                        onChange={(e) =>
                          updateInput(inp.id, "variable", e.target.value.replace(/\s/g, ""))
                        }
                      />
                      {errors[`var_${i}`] && (
                        <span className="error-msg">{errors[`var_${i}`]}</span>
                      )}
                    </div>

                    {inp.type === "select" && (
                      <div className={`form-group${errors[`opt_${i}`] ? " has-error" : ""}`}>
                        <label>Seçenekler</label>
                        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                          {inp.options.map((opt, optIdx) => (
                            <div
                              key={optIdx}
                              style={{ display: "flex", gap: "8px", alignItems: "center" }}
                            >
                              <input
                                type="text"
                                placeholder={`ör. Seçenek ${optIdx + 1}`}
                                value={opt.label}
                                onChange={(e) =>
                                  updateOption(inp.id, optIdx, "label", e.target.value)
                                }
                                style={{ flex: 2 }}
                              />
                              <input
                                type="number"
                                placeholder="Değer"
                                value={opt.value}
                                onChange={(e) =>
                                  updateOption(inp.id, optIdx, "value", e.target.value)
                                }
                                style={{ flex: 1 }}
                              />
                              {inp.options.length > 2 && (
                                <button
                                  type="button"
                                  className="btn-remove"
                                  onClick={() => removeOption(inp.id, optIdx)}
                                  title="Seçeneği sil"
                                >
                                  ✕
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          className="btn-add"
                          style={{ marginTop: "8px" }}
                          onClick={() => addOption(inp.id)}
                        >
                          + Seçenek Ekle
                        </button>
                        {errors[`opt_${i}`] && (
                          <span className="error-msg">{errors[`opt_${i}`]}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="section-block">
            <div className="section-head">
              <h2>Formül <span className="required-mark">*</span></h2>
            </div>

            {inputs.some((i) => i.variable.trim()) && (
              <div className="var-chips">
                {inputs
                  .filter((i) => i.variable.trim())
                  .map((inp) => (
                    <button
                      key={inp.id}
                      className="var-chip"
                      onClick={() => insertIntoFormula(inp.variable.trim())}
                      title={`${inp.label} değişkenini ekle`}
                    >
                      {inp.variable}
                    </button>
                  ))}
              </div>
            )}

            <div className={`form-group formula-group${errors.formula ? " has-error" : ""}`}>
              <textarea
                ref={formulaRef}
                className="formula-input"
                placeholder="ör. fiyat * kdv / 100"
                value={formula}
                onChange={(e) => setFormula(e.target.value)}
                rows={3}
                spellCheck={false}
              />
              {errors.formula && <span className="error-msg">{errors.formula}</span>}
            </div>

            <button
              className="formula-ref-toggle"
              onClick={() => setShowRef((v) => !v)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 7h16M4 12h10M4 17h7"/>
              </svg>
              Matematiksel ifadeler için tıklayın
              <svg
                className={`formula-ref-chevron${showRef ? " open" : ""}`}
                width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2"
              >
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </button>

            {showRef && (
              <div className="formula-ref-grid">
                {MATH_REF.map((item) => (
                  <button
                    type="button"
                    className="formula-ref-item"
                    key={item.name}
                    onClick={() => insertIntoFormula(item.insert)}
                    title="Formüle ekle"
                  >
                    <div className="formula-ref-name">{item.name}</div>
                    <div className="formula-ref-desc">{item.desc}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="section-block">
            <div className="section-head">
              <h2>Sonuç</h2>
            </div>

            <label className="form-group checkbox-field">
              <input
                type="checkbox"
                checked={resultAsRoot}
                onChange={(e) => setResultAsRoot(e.target.checked)}
              />
              <span>
                Köklü ifade olarak göster. (Örn: 1.4142 yerine √2)
              </span>
            </label>
          </div>

          {errors.submit && <div className="submit-error">{errors.submit}</div>}
          {successMsg && <div className="submit-success">{successMsg}</div>}

          <div className="create-actions" style={{ display: "flex", gap: "12px" }}>
            <button
              type="button"
              className="btn-outline"
              onClick={openPreview}
            >
              👁 Önizle
            </button>
            <button
              className="btn-primary"
              onClick={handleSubmit}
              disabled={loading || !!successMsg}
            >
              {loading ? "Kaydediliyor..." : "Yayınla"}
            </button>
          </div>
        </div>
      </div>

      {showPreview && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.7)",
            zIndex: 1000,
            overflowY: "auto",
            padding: "24px 12px",
          }}
          onClick={() => setShowPreview(false)}
        >
          <div
            style={{
              maxWidth: "900px",
              margin: "0 auto",
              position: "relative",
              background: "var(--bg)",
              borderRadius: "16px",
              border: "2px dashed var(--accent)",
              overflow: "hidden",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                background: "var(--accent)",
                color: "#fff",
                textAlign: "center",
                padding: "8px",
                fontSize: "0.8rem",
                fontWeight: 700,
                letterSpacing: "0.05em",
                position: "sticky",
                top: 0,
                zIndex: 1,
              }}
            >
              ÖNİZLEME — HENÜZ YAYINLANMADI
            </div>

            <button
              onClick={() => setShowPreview(false)}
              style={{
                position: "absolute",
                top: "44px",
                right: "16px",
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                width: "32px",
                height: "32px",
                cursor: "pointer",
                color: "var(--text)",
                zIndex: 2,
              }}
            >
              ✕
            </button>

            {previewWarning ? (
              <p style={{ padding: "40px 24px", textAlign: "center", color: "var(--muted)" }}>
                {previewWarning}
              </p>
            ) : (
              <div className="calc-page" style={{ minHeight: "auto", background: "transparent" }}>
                <div className="calc-header-bar">
                  <div className="calc-header-inner">
                    <div className="calc-header-row">
                      <h1 className="calc-title">{title || "(Başlıksız)"}</h1>
                    </div>
                    {description && <p className="calc-desc">{description}</p>}
                  </div>
                </div>

                <div className="calc-main">
                  <div className="calc-left">
                    <div className="calc-card">
                      {inputs
                        .filter((inp) => inp.variable.trim())
                        .map((inp) => (
                          <div className="calc-field" key={inp.id}>
                            <label className="calc-label">{inp.label || inp.variable}</label>
                            {inp.type === "select" ? (
                              <select
                                className="calc-input"
                                value={previewValues[inp.variable] ?? ""}
                                onChange={(e) => handlePreviewChange(inp.variable, e.target.value)}
                              >
                                <option value="">Seçin</option>
                                {inp.options.map((o, idx) => (
                                  <option key={idx} value={o.value}>{o.label}</option>
                                ))}
                              </select>
                            ) : inp.type === "list" ? (
                              <textarea
                                className="calc-input calc-textarea"
                                placeholder="ör. 3, 5, 8, 10"
                                rows={3}
                                value={previewValues[inp.variable] ?? ""}
                                onChange={(e) => handlePreviewChange(inp.variable, e.target.value)}
                              />
                            ) : (
                              <input
                                className="calc-input"
                                type={inp.type}
                                placeholder={`${inp.label || inp.variable} girin`}
                                value={previewValues[inp.variable] ?? ""}
                                onChange={(e) => handlePreviewChange(inp.variable, e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    calculatePreview();
                                  }
                                }}
                              />
                            )}
                          </div>
                        ))}

                      <div className="calc-btn-group">
                        <button className="calc-btn" onClick={calculatePreview}>
                          <span>Hesapla</span>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                        </button>
                        <button
                          className="calc-btn-reset"
                          onClick={() => {
                            setPreviewValues({});
                            setPreviewResult(null);
                            setPreviewCalculated(false);
                            setPreviewError("");
                          }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                          <span>Sıfırla</span>
                        </button>
                      </div>

                      {previewError && <div className="calc-error">{previewError}</div>}
                    </div>
                  </div>

                  <div className="calc-right">
                    <div className={`calc-result-box${previewCalculated ? " visible" : ""}`}>
                      <div className="calc-result-icon">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
                      </div>
                      <div className="calc-result-label">Sonuç</div>
                      <div className="calc-result-value">{previewResult}</div>
                    </div>

                    <div className="calc-formula-box">
                      <div className="calc-formula-title">Formül</div>
                      <div className="calc-formula-text">{formula}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}