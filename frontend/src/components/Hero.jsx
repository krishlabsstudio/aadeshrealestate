import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  ChevronDown as Caret,
  Headset,
  Home,
  IndianRupee,
  MapPin,
  Search,
} from "lucide-react";
import { useLang } from "../contexts/LangContext";
import { useFetch } from "../hooks/useFetch";
import { byLang } from "../utils/format";
import TrustStrip from "./TrustStrip";

/* Text word animation */
function RevealWords({ text, delay = 0, gold = false }) {
  const reduce = useReducedMotion();
  const words = String(text || "").split(/\s+/).filter(Boolean);

  return (
    <motion.span
      className="inline-flex flex-wrap"
      initial={reduce ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: false, amount: 0.4 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            delayChildren: delay,
            staggerChildren: 0.12,
          },
        },
      }}
    >
      {words.map((word, index) => (
        <motion.span
          key={`${index}-${word}`}
          className={`mr-[0.24em] inline-block ${gold ? "gold-text" : ""}`}
          variants={{
            hidden: {
              opacity: 0,
              y: 55,
              scale: 0.85,
              filter: "blur(12px)",
            },
            visible: {
              opacity: 1,
              y: 0,
              scale: 1,
              filter: "blur(0px)",
              transition: {
                duration: 1.1,
                ease: [0.16, 1, 0.3, 1],
              },
            },
          }}
        >
          {word}
        </motion.span>
      ))}
    </motion.span>
  );
}

/* Reusable scroll reveal */
function HeroReveal({ children, delay = 0, className = "" }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 40, filter: "blur(8px)" }}
      whileInView={{
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
      }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{
        duration: 1.2,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

/* Hero bottom curve */
export function HeroCurve() {
  return (
    <svg
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[44px] w-full sm:h-[58px] lg:h-[70px]"
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="heroGold" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#8F7240" />
          <stop offset=".25" stopColor="#E6C98A" />
          <stop offset=".6" stopColor="#C6A568" />
          <stop offset="1" stopColor="#E6C98A" />
        </linearGradient>
      </defs>

      <path
        d="M0,34 C220,66 430,70 690,50 C950,30 1180,6 1440,34 L1440,81 L0,81 Z"
        fill="#F7F5EF"
      />
      <path
        d="M0,34 C220,66 430,70 690,50 C950,30 1180,6 1440,34"
        fill="none"
        stroke="url(#heroGold)"
        strokeWidth="3"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M0,41 C220,73 430,77 690,57 C950,37 1180,13 1440,41"
        fill="none"
        stroke="#C6A568"
        strokeOpacity=".35"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export default function Hero() {
  const { t, lang, settings } = useLang();
  const reduce = useReducedMotion();
  const nav = useNavigate();

  const cats = useFetch("/categories").data || [];

  const [loc, setLoc] = useState("");
  const [cat, setCat] = useState("");
  const [budget, setBudget] = useState("");

  const go = (e) => {
    e.preventDefault();

    const q = new URLSearchParams();

    if (loc) q.set("location", loc);
    if (cat) q.set("category", cat);
    if (budget) q.set("max_price", budget);

    nav(`/properties?${q}`);
  };

  const sel =
    "w-full appearance-none bg-transparent py-3 pl-2 pr-6 text-sm text-white outline-none";

  const scrollDown = () => {
    window.scrollBy({
      top: window.innerHeight * 0.7,
      behavior: "smooth",
    });
  };

  return (
    <section className="relative overflow-hidden bg-deep">

      {/* Background image */}
      <motion.div
        className="absolute inset-0 bg-cover bg-[68%_30%] md:bg-[center_32%]"
        style={{
          backgroundImage: `url(${settings.hero_image_url || "/hero-house.jpg"})`,
        }}
        initial={reduce ? false : { scale: 1.15 }}
        animate={{ scale: 1 }}
        transition={{
          duration: 3.5,
          ease: [0.16, 1, 0.3, 1],
        }}
      />

      {/* Background overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-deep via-deep/80 to-deep/0 md:via-deep/70 md:to-transparent" />

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_45%,transparent_35%,rgba(5,16,11,.55)_100%)]" />

      <div className="absolute inset-0 bg-forest/20 mix-blend-multiply" />

      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/70 via-black/30 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-deep/90 to-transparent" />

      {/* Foliage - Original design and alignment */}
<motion.img
  src="/foliage/leaves.png"
  alt=""
  aria-hidden="true"
  className="pointer-events-none absolute -left-12 top-16 z-[5] w-40 -scale-x-100 opacity-90 drop-shadow-2xl sm:-left-16 sm:w-52 lg:-left-20 lg:top-12 lg:w-72 xl:w-80"
  initial={reduce ? false : { opacity: 0 }}
  animate={{ opacity: 0.9 }}
  transition={{ duration: 2.2, delay: 0.4, ease: "easeOut" }}
/>

{/* Bottom Left Tree Decoration */}
<motion.img
  src="/foliage/tree.png"
  alt=""
  aria-hidden="true"
  className="pointer-events-none absolute -left-16 bottom-40 z-[5] hidden w-64 opacity-90 drop-shadow-2xl lg:block xl:w-80"
  initial={reduce ? false : { opacity: 0 }}
  animate={{ opacity: 0.9 }}
  transition={{ duration: 2.5, delay: 0.8, ease: "easeOut" }}
/>

{/* Top Right Foliage - Enhanced Visibility */}
<motion.img
  src="/foliage/leaves.png"
  alt=""
  aria-hidden="true"
  className="pointer-events-none absolute -right-10 top-16 z-[5] w-40 opacity-90 drop-shadow-2xl sm:-right-12 sm:top-14 sm:w-52 lg:-right-16 lg:top-12 lg:w-72 xl:w-80"
  initial={reduce ? false : { opacity: 0 }}
  animate={{ opacity: 0.9 }}
  transition={{ duration: 2.2, delay: 0.6, ease: "easeOut" }}
/>

      {/* Main hero content */}
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col px-5 pb-12 pt-28 md:pt-32 lg:min-h-[640px] lg:pt-36">

        <div className="max-w-xl lg:max-w-[640px]">

          {/* Welcome */}
          <HeroReveal className="mb-5 flex items-center gap-4">
            <span className="text-xs tracking-[0.4em] text-gold">
              {t("welcome")}
            </span>

            <motion.span
              className="h-px bg-gold/70"
              initial={reduce ? false : { width: 0 }}
              whileInView={{ width: 96 }}
              viewport={{ once: false }}
              transition={{ duration: 1.4 }}
            />
          </HeroReveal>

          {/* Main heading */}
          <h1 className="text-[2.6rem] font-semibold leading-[1.12] text-white sm:text-6xl lg:text-[4.4rem]">
            <RevealWords text={t("h1a")} delay={0.1} />
            <br />
            <RevealWords text={t("h1b")} delay={0.35} gold />
          </h1>

          {/* Tagline */}
          <HeroReveal delay={0.2}>
            <p className="mt-5 font-serif text-xl italic text-white/90 sm:text-3xl">
              {t("tag")}
            </p>
          </HeroReveal>

          {/* Description */}
          <HeroReveal delay={0.3}>
            <p className="mt-4 max-w-md text-sm leading-7 text-white/80 sm:text-base">
              {t("desc")}
            </p>
          </HeroReveal>

          {/* Search form */}
          <HeroReveal delay={0.4}>
            <form
              onSubmit={go}
              className="mt-7 flex flex-col gap-1 rounded-3xl border border-white/15 bg-black/55 p-2 shadow-2xl backdrop-blur-md md:flex-row md:items-center md:rounded-full"
            >
              <label className="flex min-w-0 flex-[1.3] items-center gap-2 px-4 text-white md:border-r md:border-white/10">
                <MapPin size={18} className="shrink-0 text-gold" />

                <input
                  value={loc}
                  onChange={(e) => setLoc(e.target.value)}
                  placeholder={t("searchLoc")}
                  className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-white/50"
                />
              </label>

              <label className="relative flex min-w-0 flex-1 items-center gap-1 px-3 md:border-r md:border-white/10">
                <Home size={17} className="shrink-0 text-gold" />

                <select
                  value={cat}
                  onChange={(e) => setCat(e.target.value)}
                  className={sel}
                >
                  <option value="" className="text-black">
                    {t("allTypes")}
                  </option>

                  {cats.map((c) => (
                    <option key={c.id} value={c.slug} className="text-black">
                      {byLang(c, "name", lang)}
                    </option>
                  ))}
                </select>

                <Caret
                  size={14}
                  className="pointer-events-none absolute right-3 text-white/70"
                />
              </label>

              <label className="relative flex min-w-0 flex-1 items-center gap-1 px-3">
                <IndianRupee size={16} className="shrink-0 text-gold" />

                <select
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className={sel}
                >
                  <option value="" className="text-black">
                    {t("anyBudget")}
                  </option>
                  <option value="1000000" className="text-black">Up to ₹10 Lakhs</option>
                  <option value="2500000" className="text-black">Up to ₹25 Lakhs</option>
                  <option value="5000000" className="text-black">Up to ₹50 Lakhs</option>
                  <option value="10000000" className="text-black">Up to ₹1 Cr</option>
                  <option value="50000000" className="text-black">Up to ₹5 Cr</option>
                </select>

                <Caret
                  size={14}
                  className="pointer-events-none absolute right-3 text-white/70"
                />
              </label>

              <motion.button
                type="submit"
                whileHover={reduce ? {} : { scale: 1.04, y: -2 }}
                whileTap={reduce ? {} : { scale: 0.96 }}
                className="btn-gold justify-center !px-7"
              >
                <Search size={16} />
                {t("search")}
              </motion.button>
            </form>
          </HeroReveal>

          {/* Action buttons */}
          <HeroReveal delay={0.5} className="mt-5 flex flex-wrap gap-3">
            <motion.div
              whileHover={reduce ? {} : { y: -4, scale: 1.04 }}
              whileTap={reduce ? {} : { scale: 0.96 }}
            >
              <Link to="/properties" className="btn-gold">
                {t("explore")}
                <ArrowRight size={16} />
              </Link>
            </motion.div>

            <motion.div
              whileHover={reduce ? {} : { y: -4, scale: 1.04 }}
              whileTap={reduce ? {} : { scale: 0.96 }}
            >
              <Link to="/contact" className="btn-outline">
                <Headset size={16} />
                {t("expert")}
              </Link>
            </motion.div>
          </HeroReveal>

        </div>
      </div>

      {/* Decorative quote */}
      <motion.p
        className="pointer-events-none absolute bottom-40 right-8 z-10 hidden max-w-[16rem] -rotate-6 text-right font-script text-4xl leading-tight text-white/95 drop-shadow-lg lg:block xl:right-14 xl:text-5xl"
        initial={reduce ? false : { opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0, rotate: -6 }}
        transition={{ duration: 1.8, delay: 1.3 }}
      >
        {t("build")}
      </motion.p>

      {/* Scroll indicator */}
      <motion.button
        onClick={scrollDown}
        aria-label="Scroll down"
        className="absolute bottom-[110px] left-1/2 z-20 hidden -translate-x-1/2 rounded-full border border-gold bg-deep/60 p-2 text-gold backdrop-blur md:block lg:bottom-[128px]"
        animate={
          reduce
            ? {}
            : {
                y: [0, 8, 0],
                boxShadow: [
                  "0 0 0px rgba(198,165,104,0)",
                  "0 0 18px rgba(198,165,104,0.4)",
                  "0 0 0px rgba(198,165,104,0)",
                ],
              }
        }
        transition={{
          repeat: Infinity,
          duration: 2.4,
          ease: "easeInOut",
        }}
      >
        <ChevronDown size={18} />
      </motion.button>

      {/* Trust strip */}
      <div className="relative z-10 pb-[44px] sm:pb-[58px] lg:pb-[70px]">
        <TrustStrip />
      </div>

      <HeroCurve />
    </section>
  );
}