import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MapPin } from "lucide-react";
import WhatsAppIcon from "../../components/WhatsAppIcon";
import { useLang } from "../../contexts/LangContext";
import { useFetch } from "../../hooks/useFetch";
import useSeo from "../../hooks/useSeo";
import { Container, Empty, Reveal, SectionTitle, Spinner } from "../../components/ui";
import ContactForm from "../../components/ContactForm";
import MapEmbed from "../../components/MapEmbed";
import PropertyCard from "../../components/PropertyCard";
import { byLang, num, pick, price, waLink, waNumber } from "../../utils/format";

export default function PropertyDetail() {
  const { slug } = useParams();
  const { t, lang, settings } = useLang();
  const { data: p, loading, error } = useFetch(`/properties/${slug}`);
  const similar = useFetch(`/properties/${slug}/similar`).data || [];
  const [idx, setIdx] = useState(0);
  const title = p ? pick(p.translations, lang, "title") : "";
  useSeo(title);
  if (loading) return <div className="pt-32"><Spinner /></div>;
  if (error || !p) return <Container className="pt-40 pb-20"><Empty text={t("notFound")} /><Link to="/properties" className="btn-gold mt-6">{t("back")}</Link></Container>;
  const images = p.media.filter((m) => m.media_type === "image");
  const video = p.media.find((m) => m.media_type === "video");
  const wa = waLink(settings.builder_whatsapp || waNumber(settings.builder_phone), `Hello AADESH, I am interested in "${title}" (${price(p.price)}) – ${window.location.href}`);
  const Spec = ({ k, v }) => v ? <div className="rounded-lg border border-gold/30 bg-white p-3"><p className="text-xs text-charcoal/60">{k}</p><p className="font-medium text-forest">{v}</p></div> : null;
  return (
    <Container className="pb-20 pt-28">
      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <div className="aspect-[16/10] overflow-hidden rounded-xl bg-forest/10">
            {images[idx] ? <img src={images[idx].url} alt={title} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-forest/40">AADESH</div>}
          </div>
          {images.length > 1 && <div className="mt-3 flex gap-2 overflow-x-auto">{images.map((m, i) => <button key={m.id} onClick={() => setIdx(i)} className={`h-16 w-24 shrink-0 overflow-hidden rounded border-2 ${i === idx ? "border-gold" : "border-transparent"}`}><img src={m.url} alt="" className="h-full w-full object-cover" loading="lazy" /></button>)}</div>}
          <Reveal className="mt-8">
            <p className="text-xs uppercase tracking-widest text-gold">{byLang(p.category, "name", lang)} · {t("forSale")}</p>
            <h1 className="mt-1 text-3xl text-forest md:text-4xl">{title}</h1>
            <p className="mt-2 flex items-center gap-1 text-charcoal/70"><MapPin size={16} />{p.location}{p.district ? `, ${p.district}` : ""}</p>
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
              <Spec k={t("price")} v={price(p.price)} /><Spec k={t("area")} v={p.area_sqft && `${num(p.area_sqft)} ${t("sqft")}`} />
              <Spec k={t("dimensions")} v={p.dimensions} /><Spec k={t("bedrooms")} v={p.bedrooms} /><Spec k={t("availability")} v={t(p.availability)} />
            </div>
            <h2 className="mt-8 text-2xl text-forest">{t("description")}</h2>
            <p className="mt-2 whitespace-pre-line text-charcoal/80">{pick(p.translations, lang, "description")}</p>
            {p.features.length > 0 && <><h2 className="mt-8 text-2xl text-forest">{t("amenities")}</h2>
              <ul className="mt-2 grid grid-cols-2 gap-2 text-sm md:grid-cols-3">{p.features.map((f) => <li key={f.id} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-gold" />{byLang(f, "name", lang)}</li>)}</ul></>}
            {video && <video src={video.url} controls className="mt-8 w-full rounded-xl" />}
            <h2 className="mb-3 mt-8 text-2xl text-forest">{t("mapTitle")}</h2>
            <MapEmbed lat={p.latitude} lng={p.longitude} query={`${p.location}, Tamil Nadu`} />
          </Reveal>
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl bg-forest p-6 text-white">
            <p className="font-serif text-3xl text-gold">{price(p.price)}</p>
            <h3 className="mt-4 text-lg">{t("contactVia")}</h3>
            <a href={wa} target="_blank" rel="noreferrer" className="btn-gold my-4 w-full justify-center"><WhatsAppIcon size={16} />{t("chatWa")}</a>
            <p className="mb-2 text-sm text-white/70">{t("enquireProp")}</p>
            <ContactForm propertyId={p.id} showType={false} defaultMessage={`I am interested in: ${title}`} />
          </div>
        </aside>
      </div>
      {similar.length > 0 && <div className="mt-16"><SectionTitle title={t("similar")} /><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{similar.map((s) => <PropertyCard key={s.id} p={s} />)}</div></div>}
    </Container>
  );
}
