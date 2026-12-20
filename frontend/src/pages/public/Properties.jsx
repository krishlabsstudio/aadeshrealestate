import { useSearchParams } from "react-router-dom";
import { Filter } from "lucide-react";
import { useState } from "react";
import { useLang } from "../../contexts/LangContext";
import { useFetch } from "../../hooks/useFetch";
import useSeo from "../../hooks/useSeo";
import PropertyCard from "../../components/PropertyCard";
import { Container, Empty, PageHeader, Reveal, Spinner } from "../../components/ui";
import { byLang } from "../../utils/format";

const f = "w-full rounded border border-gold/40 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-gold";

export default function Properties() {
  const { t, lang } = useLang();
  useSeo(t("properties"));
  const [sp, setSp] = useSearchParams();
  const [show, setShow] = useState(false);
  const cats = useFetch("/categories").data || [];
  const qs = new URLSearchParams(sp);
  if (!qs.get("size")) qs.set("size", "12");
  const { data, loading } = useFetch(`/properties?${qs}`);
  const set = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); n.delete("page"); setSp(n); };
  const page = Number(sp.get("page") || 1);
  const pages = data ? Math.ceil(data.total / data.size) : 1;
  const Field = ({ k, label, type = "text" }) => (
    <label className="block text-xs text-charcoal/70">{label}<input type={type} defaultValue={sp.get(k) || ""} key={sp.get(k)} onBlur={(e) => set(k, e.target.value)} onKeyDown={(e) => e.key === "Enter" && set(k, e.target.value)} className={f} /></label>
  );
  return (
    <>
      <PageHeader title={t("properties")} sub={t("exploreSub")} />
      <Container className="grid gap-8 py-12 lg:grid-cols-[260px_1fr]">
        <aside>
          <button className="btn-outline mb-3 !text-forest lg:hidden" onClick={() => setShow(!show)}><Filter size={14} />{t("filters")}</button>
          <div className={`space-y-4 rounded-xl border border-gold/30 bg-white p-4 ${show ? "" : "hidden"} lg:block`}>
            <Field k="location" label={t("location")} />
            <label className="block text-xs text-charcoal/70">{t("categories")}
              <select value={sp.get("category") || ""} onChange={(e) => set("category", e.target.value)} className={f}>
                <option value="">{t("all")}</option>{cats.map((c) => <option key={c.id} value={c.slug}>{byLang(c, "name", lang)}</option>)}
              </select></label>
            <Field k="min_price" label={t("minPrice")} type="number" /><Field k="max_price" label={t("maxPrice")} type="number" />
            <Field k="min_area" label={t("minArea")} type="number" /><Field k="max_area" label={t("maxArea")} type="number" />
            <label className="block text-xs text-charcoal/70">{t("availability")}
              <select value={sp.get("availability") || ""} onChange={(e) => set("availability", e.target.value)} className={f}>
                <option value="">{t("any")}</option>{["AVAILABLE", "UNDER_NEGOTIATION", "BOOKED", "SOLD"].map((s) => <option key={s} value={s}>{t(s)}</option>)}
              </select></label>
            <button onClick={() => setSp({})} className="text-sm text-forest underline">{t("reset")}</button>
          </div>
        </aside>
        <div>
          {data && <p className="mb-4 text-sm text-charcoal/70">{data.total} {t("results")}</p>}
          {loading && !data ? <Spinner /> : !data?.items.length ? <Empty text={t("noProps")} /> : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{data.items.map((p, i) => <Reveal key={p.id} delay={(i % 3) * 0.05}><PropertyCard p={p} /></Reveal>)}</div>
          )}
          {pages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4">
              <button disabled={page <= 1} onClick={() => { const n = new URLSearchParams(sp); n.set("page", page - 1); setSp(n); }} className="btn-outline !text-forest disabled:opacity-40">{t("prev")}</button>
              <span className="text-sm">{page} / {pages}</span>
              <button disabled={page >= pages} onClick={() => { const n = new URLSearchParams(sp); n.set("page", page + 1); setSp(n); }} className="btn-outline !text-forest disabled:opacity-40">{t("next")}</button>
            </div>)}
        </div>
      </Container>
    </>
  );
}
