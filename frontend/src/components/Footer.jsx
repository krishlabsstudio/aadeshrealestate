
import { Link } from "react-router-dom";
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { useLang } from "../contexts/LangContext";
import { useFetch } from "../hooks/useFetch";
import { byLang, pick } from "../utils/format";
import logo from "../assets/aadesh-logo.png";

/** Skyline + leaf line art, drawn in thin gold strokes. Purely decorative. */
function SkylineArt() {
  return (
    <svg viewBox="0 0 520 120" className="h-24 w-auto text-gold/35 lg:h-28" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" aria-hidden="true">
      <path d="M0 112 H520" />
      <path d="M20 112 V70 L50 52 L80 70 V112 M36 112 V88 H64 V112 M50 52 V40" />
      <path d="M110 112 V58 H170 V112 M110 58 L140 38 L170 58 M124 72 h12 v14 h-12z M146 72 h12 v14 h-12z M132 112 V96 h16 V112" />
      <path d="M200 112 V30 H262 V112 M212 44 h10 v10 h-10z M240 44 h10 v10 h-10z M212 68 h10 v10 h-10z M240 68 h10 v10 h-10z M222 112 V92 h18 V112" />
      <path d="M295 112 V64 L330 44 L365 64 V112 M312 112 V84 H348 V112 M330 44 V32" />
      <path d="M400 112 V74 H455 V112 M400 74 L428 54 L455 74" />
      <path d="M486 112 V70 M486 70 C470 66 464 56 462 48 M486 70 C500 66 506 56 508 48 M486 78 C472 76 466 70 462 64 M486 78 C500 76 506 70 510 64" />
    </svg>
  );
}

function LeafArt() {
  return (
    <svg viewBox="0 0 140 220" className="h-44 w-auto text-gold/25" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true">
      <path d="M20 215 C30 150 50 80 110 8" />
      {[[34,170,-22],[44,140,-24],[54,112,-26],[68,84,-28],[84,56,-30]].map(([x,y,r],i)=>(
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><path d="M0 0 C18 -14 40 -10 52 4 C36 14 14 14 0 0Z" /><path d="M0 0 L46 4" /></g>
      ))}
      {[[30,176,200],[40,146,198],[50,118,196],[64,90,194]].map(([x,y,r],i)=>(
        <g key={`b${i}`} transform={`translate(${x} ${y}) rotate(${r})`}><path d="M0 0 C18 -14 40 -10 50 4 C34 14 14 14 0 0Z" /><path d="M0 0 L44 4" /></g>
      ))}
    </svg>
  );
}

/** Shallow curved top edge with a thin gold accent. Overlaps the previous section so there is never a white gap. */
function FooterCurve() {
  return (
    <svg className="pointer-events-none absolute inset-x-0 -top-[34px] block h-[36px] w-full sm:-top-[46px] sm:h-[48px] lg:-top-[58px] lg:h-[60px]" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="footGold" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#E6C98A" /><stop offset=".5" stopColor="#B08E4E" /><stop offset="1" stopColor="#E6C98A" />
        </linearGradient>
      </defs>
      <path d="M0,52 C260,6 520,6 760,30 C1000,54 1220,62 1440,22 L1440,81 L0,81 Z" fill="#0B2118" />
      <path d="M0,52 C260,6 520,6 760,30 C1000,54 1220,62 1440,22" fill="none" stroke="url(#footGold)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function Footer() {
  const { t, lang, settings } = useLang();
  const cats = useFetch("/categories").data || [];
  const services = useFetch("/services").data || [];
  const h = "mb-4 font-serif text-lg text-gold";
  const a = "block py-1 text-sm text-white/75 transition hover:text-gold";
  const soc = "flex h-9 w-9 items-center justify-center rounded-full border border-gold/60 text-gold transition hover:bg-gold hover:text-deep";

  return (
    <footer className="relative bg-deep text-white">
      <FooterCurve />

      {/* Original SVG Leaf Art */}
      <div className="pointer-events-none absolute bottom-24 left-0 z-0 hidden lg:block"><LeafArt /></div>

      {/* PNG Leaves - Behind Logo */}
      <img
        src="/foliage/leaves.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -left-10 top-6 z-0 hidden w-48 -scale-x-100 opacity-25 drop-shadow-xl lg:block xl:w-56"
      />

      {/* Coconut Tree - Raised towards the curved top edge */}
      <img
        src="/foliage/tree.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-28 right-0 z-0 hidden w-64 opacity-20 drop-shadow-xl lg:block xl:bottom-32 xl:w-80"
      />

      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 pb-12 pt-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.3fr] lg:pt-16">
        <div>
          <img src={settings.logo_url || logo} alt="AADESH Real Estate & Land Promoters" className="h-16 w-auto" />
          <p className="mt-4 font-serif text-base italic text-white/80">{t("footerDesc")}</p>
          <p className="mt-6 text-xs uppercase tracking-[0.25em] text-gold">{t("followUs")}</p>
          <div className="mt-3 flex gap-3">
            {settings.facebook_url && <a aria-label="Facebook" href={settings.facebook_url} target="_blank" rel="noreferrer" className={soc}><Facebook size={16} /></a>}
            {settings.instagram_url && <a aria-label="Instagram" href={settings.instagram_url} target="_blank" rel="noreferrer" className={soc}><Instagram size={16} /></a>}
            {settings.youtube_url && <a aria-label="YouTube" href={settings.youtube_url} target="_blank" rel="noreferrer" className={soc}><Youtube size={16} /></a>}
          </div>
        </div>
        <div><h4 className={h}>{t("quickLinks")}</h4>
          {[["/", "home"], ["/about", "about"], ["/properties", "properties"], ["/land-projects", "projects"], ["/gallery", "gallery"], ["/blog", "blog"], ["/contact", "contact"]].map(([to, k]) => <Link key={to} to={to} className={a}>{t(k)}</Link>)}
        </div>
        <div><h4 className={h}>{t("services")}</h4>
          {services.map((s) => <Link key={s.id} to="/services" className={a}>{pick(s.translations, lang, "title")}</Link>)}
        </div>
        <div><h4 className={h}>{t("categories")}</h4>
          {cats.map((c) => <Link key={c.id} to={`/properties?category=${c.slug}`} className={a}>{byLang(c, "name", lang)}</Link>)}
        </div>
        <div><h4 className={h}>{t("contact")}</h4>
          <p className="text-sm text-white/70">{t("builder")}<br /><a className="flex items-center gap-2 text-white hover:text-gold" href={`tel:${settings.builder_phone}`}><Phone size={14} className="text-gold" />{settings.builder_phone}</a></p>
          <p className="mt-3 text-sm text-white/70">{t("promoter")}<br /><a className="flex items-center gap-2 text-white hover:text-gold" href={`tel:${settings.land_promoter_phone}`}><Phone size={14} className="text-gold" />{settings.land_promoter_phone}</a></p>
          {settings.address && <p className="mt-3 flex items-start gap-2 text-sm text-white/70"><MapPin size={14} className="mt-0.5 shrink-0 text-gold" />{settings.address}</p>}
          {settings.email && <p className="mt-2 flex items-center gap-2 text-sm text-white/70"><Mail size={14} className="text-gold" />{settings.email}</p>}
        </div>
      </div>
      <div className="relative mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 border-t border-gold/20 px-5 py-5 text-xs text-white/60 md:flex-row">
        <span>© {new Date().getFullYear()} {settings.company_name || "AADESH"}. {t("rights")} · <Link to="/privacy-policy" className="hover:text-gold">{t("privacy")}</Link> · <Link to="/terms-and-conditions" className="hover:text-gold">{t("terms")}</Link></span>
        <div className="hidden md:block"><SkylineArt /></div>
      </div>
      <div className="h-1 bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
    </footer>
  );
}
