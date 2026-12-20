import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Menu, MessageCircle, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useLang } from "../contexts/LangContext";
import { useFetch } from "../hooks/useFetch";
import { byLang, pick, waLink, waNumber } from "../utils/format";
import logo from "../assets/aadesh-logo.png";

function Dropdown({ label, to, items, active }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <NavLink to={to} className={`flex items-center gap-1 border-b-2 pb-1 text-sm text-white/90 transition hover:text-gold ${active ? "border-gold" : "border-transparent"}`}>
        {label}<ChevronDown size={14} />
      </NavLink>
      <AnimatePresence>
        {open && items.length > 0 && (
          <motion.ul initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.25 }}
            className="absolute left-0 top-full z-50 mt-2 min-w-56 rounded-lg border border-gold/30 bg-deep/95 py-2 shadow-xl backdrop-blur">
            {items.map((i) => <li key={i.to}><Link to={i.to} onClick={() => setOpen(false)} className="block px-4 py-2 text-sm text-white/80 hover:bg-forest hover:text-gold">{i.label}</Link></li>)}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Navbar() {
  const { t, lang, setLang, settings } = useLang();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const cats = useFetch("/categories").data || [];
  const projects = useFetch("/land-projects").data || [];
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  const wa = waLink(settings.builder_whatsapp || waNumber(settings.builder_phone), "Hello AADESH, I would like to enquire about a property.");
  const plain = [["/about", "about"], ["/services", "services"], ["/gallery", "gallery"], ["/blog", "blog"], ["/contact", "contact"]];
  const onHome = pathname === "/";
  const solid = scrolled || !onHome;
  const lk = ({ isActive }) => `border-b-2 pb-1 text-sm text-white/90 transition hover:text-gold ${isActive ? "border-gold" : "border-transparent"}`;
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${solid ? "bg-deep/95 shadow-lg backdrop-blur" : "bg-gradient-to-b from-black/70 via-black/25 to-transparent"}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
        <Link to="/"><img src={settings.logo_url || logo} alt="AADESH Real Estate & Land Promoters" className="h-12 w-auto md:h-14 drop-shadow-[0_2px_6px_rgba(0,0,0,.5)]" /></Link>
        <motion.nav initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.06 } } }} className="hidden items-center gap-5 xl:gap-8 lg:flex">
          {[
            <NavLink key="h" to="/" end className={lk}>{t("home")}</NavLink>,
            <Dropdown key="p" to="/properties" label={t("properties")} active={pathname.startsWith("/properties")}
              items={cats.map((c) => ({ to: `/properties?category=${c.slug}`, label: byLang(c, "name", lang) }))} />,
            <Dropdown key="l" to="/land-projects" label={t("projects")} active={pathname.startsWith("/land-projects")}
              items={projects.map((p) => ({ to: `/land-projects/${p.slug}`, label: pick(p.translations, lang, "name") }))} />,
            ...plain.map(([to, k]) => <NavLink key={to} to={to} className={lk}>{t(k)}</NavLink>),
          ].map((el, i) => <motion.div key={i} variants={{ h: { opacity: 0, y: -8 }, s: { opacity: 1, y: 0 } }}>{el}</motion.div>)}
        </motion.nav>
        <div className="hidden items-center gap-4 lg:flex">
          <button onClick={() => setLang(lang === "en" ? "ta" : "en")} className="border-l border-white/20 pl-4 text-sm text-white" aria-label="Switch language">
            <span className={lang === "en" ? "text-gold" : ""}>EN</span> / <span className={lang === "ta" ? "text-gold" : ""}>தமிழ்</span>
          </button>
          <a href={wa} target="_blank" rel="noreferrer" className="btn-outline !border-gold/80 !bg-deep/40 !py-2.5 backdrop-blur"><MessageCircle size={16} />{t("whatsapp")}</a>
        </div>
        <button className="p-2 text-white lg:hidden" onClick={() => setOpen(true)} aria-label="Menu"><Menu /></button>
      </div>
      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-black/60" onClick={() => setOpen(false)} />
            <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.4 }} className="fixed inset-y-0 right-0 z-50 w-72 overflow-y-auto bg-deep p-6 text-white">
              <button onClick={() => setOpen(false)} className="mb-6 p-1" aria-label="Close"><X /></button>
              <div className="flex flex-col gap-5">
                <Link to="/">{t("home")}</Link><Link to="/properties">{t("properties")}</Link><Link to="/land-projects">{t("projects")}</Link>
                {plain.map(([to, k]) => <Link key={to} to={to}>{t(k)}</Link>)}
                <button onClick={() => setLang(lang === "en" ? "ta" : "en")} className="text-left text-gold">{lang === "en" ? "தமிழ்" : "English"}</button>
                <a href={wa} className="btn-gold justify-center">{t("whatsapp")}</a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
