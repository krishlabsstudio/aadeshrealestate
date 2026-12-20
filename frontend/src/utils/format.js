export const price = (v) => {
  const n = Number(v);
  if (!isFinite(n) || n <= 0) return "—";
  if (n >= 1e7) return `₹${+(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${+(n / 1e5).toFixed(2)} Lakhs`;
  return `₹${n.toLocaleString("en-IN")}`;
};
export const num = (v) => (v == null ? "—" : Number(v).toLocaleString("en-IN"));
export const pick = (list, lang, field) => {
  const l = list || [];
  const row = l.find((x) => x.lang === lang && x[field]) || l.find((x) => x.lang === "en" && x[field]) || l.find((x) => x[field]);
  return row ? row[field] : "";
};
export const byLang = (obj, base, lang) => (lang === "ta" && obj?.[`${base}_ta`]) || obj?.[`${base}_en`] || "";
export const waLink = (number, text) => `https://wa.me/${number}?text=${encodeURIComponent(text || "")}`;
export const digits = (s) => (s || "").replace(/\D/g, "");
export const waNumber = (n) => { const d = digits(n); return d.length === 10 ? `91${d}` : d; };
export const fmtDate = (d) => (d ? new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—");
export const STATUS_COLORS = { AVAILABLE: "#2E7D32", UNDER_NEGOTIATION: "#E0A100", BOOKED: "#1565C0", SOLD: "#B23A3A" };
