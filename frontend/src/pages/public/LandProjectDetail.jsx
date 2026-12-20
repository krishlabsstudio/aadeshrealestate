import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { useLang } from "../../contexts/LangContext";
import { useFetch } from "../../hooks/useFetch";
import useSeo from "../../hooks/useSeo";
import { Container, Empty, Spinner } from "../../components/ui";
import ContactForm from "../../components/ContactForm";
import MapEmbed from "../../components/MapEmbed";
import { STATUS_COLORS, num, pick, price } from "../../utils/format";

function PlotInventory({ plots, onEnquire }) {
  const { t } = useLang();
  const [filter, setFilter] = useState("ALL");
  const [sel, setSel] = useState(null);
  const counts = useMemo(() => plots.reduce((a, p) => ({ ...a, [p.status]: (a[p.status] || 0) + 1 }), {}), [plots]);
  const shown = plots.filter((p) => filter === "ALL" || p.status === filter);
  const chip = (k, label, color) => (
    <button key={k} onClick={() => setFilter(k)} className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs transition ${filter === k ? "border-forest bg-forest text-white" : "border-gold/40 bg-white"}`}>
      {color && <span className="h-3 w-3 rounded-sm" style={{ background: color }} />}{label}{k !== "ALL" && ` (${counts[k] || 0})`}
    </button>);
  if (!plots.length) return <Empty text="—" />;
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div>
        <div className="mb-4 flex flex-wrap gap-2">{chip("ALL", `${t("all")} (${plots.length})`)}{Object.keys(STATUS_COLORS).map((s) => chip(s, t(s), STATUS_COLORS[s]))}</div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
          {shown.map((p) => (
            <motion.button key={p.id} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }} onClick={() => setSel(p)} aria-label={`${t("plot")} ${p.plot_number}`}
              className={`rounded-md px-1 py-3 text-xs font-semibold text-white ring-offset-2 transition ${sel?.id === p.id ? "ring-2 ring-gold" : ""}`} style={{ background: STATUS_COLORS[p.status] }}>
              {p.plot_number}
            </motion.button>))}
        </div>
      </div>
      <div className="rounded-xl border border-gold/30 bg-white p-4 lg:sticky lg:top-24 lg:self-start">
        {!sel ? <p className="text-sm text-charcoal/60">{t("selectPlot")}</p> : (
          <motion.div key={sel.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-2 text-sm">
            <h4 className="font-serif text-2xl text-forest">{t("plot")} {sel.plot_number}</h4>
            <span className="inline-block rounded px-2 py-0.5 text-xs text-white" style={{ background: STATUS_COLORS[sel.status] }}>{t(sel.status)}</span>
            {sel.dimensions && <p>{t("dimensions")}: <b>{sel.dimensions}</b></p>}
            {sel.area_sqft && <p>{t("area")}: <b>{num(sel.area_sqft)} {t("sqft")}</b></p>}
            {sel.facing && <p>{t("facing")}: <b>{sel.facing}</b></p>}
            <p>{t("price")}: <b>{sel.price ? price(sel.price) : "—"}</b></p>
            {sel.status === "AVAILABLE" && <button onClick={() => onEnquire(sel)} className="btn-gold mt-2 w-full justify-center">{t("enquirePlot")}</button>}
          </motion.div>)}
      </div>
    </div>
  );
}

export default function LandProjectDetail() {
  const { slug } = useParams();
  const { t, lang } = useLang();
  const { data: p, loading, error } = useFetch(`/land-projects/${slug}`);
  const [msg, setMsg] = useState("");
  const name = p ? pick(p.translations, lang, "name") : "";
  useSeo(name);
  if (loading) return <div className="pt-32"><Spinner /></div>;
  if (error || !p) return <Container className="pb-20 pt-40"><Empty text={t("notFound")} /><Link to="/land-projects" className="btn-gold mt-6">{t("back")}</Link></Container>;
  const imgs = [p.cover_image_url, ...p.media.filter((m) => m.media_type === "image").map((m) => m.url)].filter(Boolean);
  return (
    <Container className="pb-20 pt-28">
      <p className="text-xs uppercase tracking-widest text-gold">{t(p.status)}</p>
      <h1 className="mt-1 text-4xl text-forest">{name}</h1>
      <p className="mt-2 flex items-center gap-1 text-charcoal/70"><MapPin size={16} />{p.location}</p>
      {imgs.length > 0 && <div className="mt-6 grid gap-3 md:grid-cols-3"><img src={imgs[0]} alt="" className="aspect-[16/10] w-full rounded-xl object-cover md:col-span-2 md:row-span-2" />{imgs.slice(1, 3).map((u) => <img key={u} src={u} alt="" loading="lazy" className="aspect-[16/10] w-full rounded-xl object-cover" />)}</div>}
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <p className="whitespace-pre-line text-charcoal/80">{pick(p.translations, lang, "description")}</p>
          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            {[[t("totalPlots"), p.total_plots], [t("availablePlots"), p.available_plots], [t("status"), t(p.status)]].map(([k, v]) => <div key={k} className="rounded-lg border border-gold/30 bg-white p-3"><p className="text-xs text-charcoal/60">{k}</p><p className="text-lg font-semibold text-forest">{v}</p></div>)}
          </div>
          {p.approval_details && <p className="mt-4 rounded-lg bg-forest/10 p-3 text-sm"><b>{t("approval")}:</b> {p.approval_details}</p>}
          {p.amenities?.length > 0 && <><h2 className="mt-8 text-2xl text-forest">{t("amenities")}</h2><ul className="mt-2 grid grid-cols-2 gap-2 text-sm">{p.amenities.map((a) => <li key={a} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-gold" />{a}</li>)}</ul></>}
          {p.master_plan_url && <><h2 className="mt-8 text-2xl text-forest">{t("masterPlan")}</h2><a href={p.master_plan_url} target="_blank" rel="noreferrer"><img src={p.master_plan_url} alt={t("masterPlan")} loading="lazy" className="mt-3 w-full rounded-xl border border-gold/30" /></a></>}
        </div>
        <aside id="enquire" className="lg:sticky lg:top-24 lg:self-start"><div className="rounded-2xl bg-forest p-6 text-white"><h3 className="mb-3 text-xl text-gold">{t("siteVisit")}</h3>
          <ContactForm projectId={p.id} defaultType="LAND_PROMOTION" showType={false} defaultMessage={msg || `Site visit enquiry for ${name}`} /></div></aside>
      </div>
      <h2 className="mb-4 mt-12 text-3xl text-forest">{t("plotInventory")}</h2>
      <PlotInventory plots={p.plots} onEnquire={(pl) => { setMsg(`I am interested in Plot ${pl.plot_number} at ${name}`); document.getElementById("enquire")?.scrollIntoView({ behavior: "smooth" }); }} />
      <h2 className="mb-3 mt-12 text-3xl text-forest">{t("mapTitle")}</h2>
      <MapEmbed lat={p.latitude} lng={p.longitude} query={`${p.location}, Tamil Nadu`} />
    </Container>
  );
}
