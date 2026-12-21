
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  Car,
  Handshake,
  Home as HomeIcon,
  Instagram,
  MapPin,
  MapPinned,
  Phone,
  Play,
  ShieldCheck,
  Tag,
  Map as MapIcon,
  Quote,
} from "lucide-react";
import WhatsAppIcon from "./WhatsAppIcon";

import { useLang } from "../contexts/LangContext";
import { useFetch } from "../hooks/useFetch";
import { byLang, pick, waLink, waNumber } from "../utils/format";
import {
  Container,
  Empty,
  Reveal,
  TextReveal,
} from "./ui";
import PropertyCard from "./PropertyCard";
import ContactForm from "./ContactForm";
import TrustStrip from "./TrustStrip";
import MapEmbed from "./MapEmbed";

export const ICONS = {
  Home: HomeIcon,
  Tag,
  Map: MapIcon,
  Handshake,
  Car,
};

export function Highlights() {
  return (
    <section className="bg-deep">
      <TrustStrip />
    </section>
  );
}

const Eyebrow = ({ children }) => (
  <p className="mb-2 flex items-center justify-center gap-4 text-[11px] font-medium tracking-[0.4em] text-charcoal/80">
    <span className="h-px w-12 bg-gold sm:w-20" />
    {children}
    <span className="h-px w-12 bg-gold sm:w-20" />
  </p>
);

export function Categories() {
  const { t, lang } = useLang();
  const { data } = useFetch("/categories");

  return (
    <section className="paper-bg relative -mt-px pb-12 pt-8 sm:pt-10">
      <Container>
        <Reveal className="relative mb-8 text-center">
          <Eyebrow>{t("ourProps")}</Eyebrow>
          <h2 className="text-3xl text-forest md:text-4xl">
            <TextReveal>{t("exploreProps")}</TextReveal>
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-charcoal/75 md:text-base">
            {t("exploreSub")}
          </p>
          <Link
            to="/properties"
            className="mt-4 inline-block text-sm font-medium text-forest hover:text-gold md:absolute md:right-0 md:top-10 md:mt-0"
          >
            {t("viewAll")} →
          </Link>
        </Reveal>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {(data || []).map((c, i) => (
            <Reveal key={c.id} delay={i * 0.05}>
              <motion.div
                whileHover={{ y: -6 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="card-shadow group relative overflow-hidden rounded-xl bg-forest"
              >
                <Link
                  to={`/properties?category=${c.slug}`}
                  className="relative block aspect-[16/10]"
                >
                  {c.image_url && (
                    <motion.img
                      src={c.image_url}
                      alt={byLang(c, "name", lang)}
                      loading="lazy"
                      whileHover={{ scale: 1.08 }}
                      transition={{ duration: 0.7 }}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-deep/90 via-deep/10 to-transparent" />

                  <span className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-2 text-sm font-medium text-white sm:text-base">
                    <Building2 size={18} className="text-gold" />
                    {byLang(c, "name", lang)}
                  </span>
                </Link>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function Featured() {
  const { t } = useLang();
  const { data } = useFetch("/properties?featured=true&size=8");
  const list = data?.items || [];

  return (
    <section className="paper-bg pb-20 pt-6">
      <Container>
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-2 text-[11px] font-medium tracking-[0.4em] text-gold">
              {t("ourProps")}
            </p>
            <h2 className="text-3xl text-forest md:text-4xl">
              {t("featured")}
            </h2>
            <p className="mt-1 text-sm text-charcoal/70 md:text-base">
              {t("featuredSub")}
            </p>
          </div>

          <Link
            to="/properties"
            className="text-sm font-medium text-forest hover:text-gold"
          >
            {t("viewAll")} →
          </Link>
        </Reveal>

        {list.length === 0 ? (
          <Empty text={t("noProps")} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {list.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.06}>
                <PropertyCard p={p} />
              </Reveal>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}

export function LandShowcase() {
  const { t, lang } = useLang();
  const { data } = useFetch("/land-projects");
  const list = data || [];
  const p = list.find((x) => x.is_featured) || list[0];

  const perks = [
    ["DTCP Approved Layouts", ShieldCheck],
    ["Well-Planned Infrastructure", MapIcon],
    ["Prime Locations", MapPinned],
  ];

  return (
    <section className="relative overflow-hidden bg-deep text-white">
      {p?.cover_image_url && (
        <img
          src={p.cover_image_url}
          alt=""
          loading="lazy"
          className="absolute inset-y-0 left-0 h-full w-full object-cover opacity-90 lg:w-[58%]"
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-r from-deep/40 via-deep/85 to-deep lg:from-transparent lg:via-deep/50 lg:to-deep" />

      <Container className="relative grid items-center gap-8 py-14 lg:grid-cols-[1.05fr_1fr_0.8fr] lg:py-16">
        <Reveal className="hidden lg:block">
          <span className="inline-flex items-center gap-2 rounded-full bg-deep/85 px-4 py-2 text-sm text-gold backdrop-blur">
            <MapPinned size={16} />
            Premium Land Development
          </span>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-start-2">
          <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-deep/85 px-4 py-2 text-sm text-gold backdrop-blur lg:hidden">
            <MapPinned size={16} />
            Premium Land Development
          </span>

          <h2 className="text-3xl text-gold md:text-4xl">
            {t("landProjects")}
          </h2>

          <p className="mt-3 max-w-md text-sm text-white/80 md:text-base">
            {t("landSub")}
          </p>

          <ul className="mt-5 space-y-3">
            {perks.map(([label, I]) => (
              <li key={label} className="flex items-center gap-3 text-sm">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold/90 text-deep">
                  <I size={16} />
                </span>
                {label}
              </li>
            ))}
          </ul>

          {list.length > 0 && (
            <Link to="/land-projects" className="btn-gold mt-6">
              {t("exploreProject")}
              <ArrowRight size={16} />
            </Link>
          )}
        </Reveal>

        <Reveal delay={0.2} className="lg:col-start-3">
          {p ? (
            <motion.div
              whileHover={{ y: -5 }}
              transition={{ duration: 0.35 }}
              className="rounded-xl bg-white p-4 text-charcoal shadow-2xl"
            >
              <h3 className="text-lg font-semibold text-forest">
                {pick(p.translations, lang, "name")}
              </h3>

              <p className="mt-1 flex items-center gap-1 text-sm">
                <MapPin size={14} className="text-gold" />
                {p.location}
              </p>

              <div className="mt-2 flex flex-wrap gap-x-5 text-sm">
                <span>
                  {t("totalPlots")}: <b>{p.total_plots}</b>
                </span>
                <span>
                  {t("availablePlots")}: <b>{p.available_plots}</b>
                </span>
              </div>

              {p.cover_image_url && (
                <img
                  src={p.cover_image_url}
                  alt=""
                  loading="lazy"
                  className="mt-3 aspect-[16/9] w-full rounded object-cover"
                />
              )}

              <p className="mt-2 line-clamp-2 text-xs text-charcoal/70">
                {pick(p.translations, lang, "description")}
              </p>

              <Link
                to={`/land-projects/${p.slug}`}
                className="mt-3 flex items-center justify-center gap-2 border-t pt-3 text-sm font-medium text-forest hover:text-gold"
              >
                {t("viewProject")}
                <ArrowRight size={15} />
              </Link>
            </motion.div>
          ) : (
            <Empty text={t("noProjects")} />
          )}
        </Reveal>
      </Container>
    </section>
  );
}

function ServicesBlock() {
  const { t, lang } = useLang();
  const list = useFetch("/services").data || [];

  return (
    <div>
      <h2 className="text-3xl text-forest">{t("ourServices")}</h2>
      <p className="mt-1 text-sm text-charcoal/70">{t("servicesSub")}</p>

      <div className="mt-6 grid grid-cols-3 gap-5 sm:grid-cols-5">
        {list.map((s, i) => {
          const I = ICONS[s.icon] || Building2;

          return (
            <Reveal key={s.id} delay={i * 0.06} className="text-center">
              <Link to="/services" className="group block">
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-forest text-gold ring-2 ring-gold/30 transition duration-500 group-hover:bg-gold group-hover:text-deep"
                >
                  <I size={24} strokeWidth={1.4} />
                </motion.div>

                <p className="mt-2 text-xs font-medium text-forest sm:text-sm">
                  {pick(s.translations, lang, "title")}
                </p>
              </Link>
            </Reveal>
          );
        })}
      </div>

      <Link
        to="/services"
        className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-forest hover:text-gold"
      >
        {t("learnMore")}
        <ArrowRight size={14} />
      </Link>
    </div>
  );
}

function ReelsBlock() {
  const { t, settings } = useLang();
  const list = useFetch("/reels?home_only=true").data || [];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-3xl text-forest">{t("reels")}</h2>
          <p className="mt-1 text-sm text-charcoal/70">{t("reelsSub")}</p>
        </div>

        <Link
          to="/instagram"
          className="text-sm text-gold hover:text-forest"
        >
          {t("viewAllReels")} →
        </Link>
      </div>

      {list.length === 0 ? (
        <div className="mt-6">
          <Empty text={t("noReels")} />
        </div>
      ) : (
        <div className="no-scrollbar mt-6 flex snap-x gap-3 overflow-x-auto pb-2">
          {list.map((r) => (
            <div
              key={r.id}
              className="w-28 shrink-0 snap-start sm:w-32"
            >
              <ReelCard r={r} />
            </div>
          ))}
        </div>
      )}

      {settings.instagram_url && (
        <a
          href={settings.instagram_url}
          target="_blank"
          rel="noreferrer"
          className="btn-gold mt-4 !px-5 !py-2.5"
        >
          <Instagram size={16} />
          {t("follow")} @tn_72_76_landpromoter
        </a>
      )}
    </div>
  );
}

export function ServicesSection() {
  return (
    <section className="paper-bg py-16">
      <Container>
        <Reveal>
          <ServicesBlock />
        </Reveal>
      </Container>
    </section>
  );
}

export function ReelsSection() {
  return (
    <section className="bg-white py-16">
      <Container>
        <Reveal>
          <ReelsBlock />
        </Reveal>
      </Container>
    </section>
  );
}

export function ServicesAndReels() {
  return (
    <section className="paper-bg py-14">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1px_1fr] lg:gap-10">
        <Reveal>
          <ServicesBlock />
        </Reveal>

        <div className="hidden bg-gold/30 lg:block" />

        <Reveal delay={0.1}>
          <ReelsBlock />
        </Reveal>
      </Container>
    </section>
  );
}

export function ReelCard({ r }) {
  return (
    <motion.a
      href={r.reel_url}
      target="_blank"
      rel="noreferrer"
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="group relative block aspect-[9/16] overflow-hidden rounded-xl bg-forest"
    >
      {r.thumbnail_url ? (
        <motion.img
          src={r.thumbnail_url}
          alt={r.title}
          loading="lazy"
          whileHover={{ scale: 1.1 }}
          transition={{ duration: 0.7 }}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full items-center justify-center">
          <Instagram className="text-gold" size={40} />
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-deep/90 via-transparent" />

      <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur">
        <Play size={20} fill="white" />
      </span>

      <span className="absolute inset-x-3 bottom-3 line-clamp-2 text-sm text-white">
        {r.title}
      </span>
    </motion.a>
  );
}

export function TestimonialCarousel({ embedded = false }) {
  const { t, lang } = useLang();
  const list = useFetch("/testimonials").data || [];
  const [i, setI] = useState(0);

  useEffect(() => {
    if (list.length < 2) return;

    const id = setInterval(() => {
      setI((x) => (x + 1) % list.length);
    }, 6000);

    return () => clearInterval(id);
  }, [list.length]);

  const cur = list[i % (list.length || 1)];

  const body = (
    <>
      <h2 className="text-3xl text-forest">{t("clients")}</h2>
      <p className="mt-1 text-sm text-charcoal/70">{t("clientsSub")}</p>

      {!cur ? (
        <div className="mt-6">
          <Empty text={t("noTestimonials")} />
        </div>
      ) : (
        <div className="mt-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={cur.id}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.45 }}
              className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left"
            >
              {cur.photo_url ? (
                <img
                  src={cur.photo_url}
                  alt=""
                  className="h-28 w-28 shrink-0 rounded-full border-4 border-white object-cover shadow-lg ring-2 ring-gold/40"
                />
              ) : (
                <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-forest text-gold ring-2 ring-gold/40">
                  <Quote />
                </div>
              )}

              <div>
                <p className="font-serif text-lg leading-relaxed text-charcoal">
                  “{(lang === "ta" && cur.quote_ta) || cur.quote_en}”
                </p>

                <p className="mt-3 font-medium text-forest">
                  — {cur.customer_name}
                </p>

                {cur.is_sample && (
                  <span className="mt-2 inline-block rounded bg-gold/20 px-2 py-0.5 text-xs text-forest">
                    {t("sample")}
                  </span>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {list.length > 1 && (
            <div className="mt-6 flex items-center justify-center gap-3 sm:justify-start">
              <button
                aria-label={t("prev")}
                onClick={() =>
                  setI((i) => (i - 1 + list.length) % list.length)
                }
              >
                <ChevronLeft size={18} />
              </button>

              {list.map((x, k) => (
                <button
                  key={x.id}
                  aria-label={`Slide ${k + 1}`}
                  onClick={() => setI(k)}
                  className={`h-2 w-2 rounded-full ${
                    k === i % list.length ? "bg-gold" : "bg-forest/30"
                  }`}
                />
              ))}

              <button
                aria-label={t("next")}
                onClick={() => setI((i) => (i + 1) % list.length)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );

  if (embedded) {
    return (
      <div className="paper-bg flex items-center px-5 py-14 lg:justify-end lg:px-10">
        <div className="w-full max-w-xl">{body}</div>
      </div>
    );
  }

  return (
    <section className="paper-bg py-20">
      <Container>
        <div className="mx-auto max-w-3xl">{body}</div>
      </Container>
    </section>
  );
}

export function ContactBlock({ compact = false, embedded = false }) {
  const { t, settings } = useLang();

  const bw =
    settings.builder_whatsapp || waNumber(settings.builder_phone);

  const lw =
    settings.land_promoter_whatsapp ||
    waNumber(settings.land_promoter_phone);

  const Row = ({ label, phone, wa, msg }) => (
    <div className="rounded-lg border border-white/15 p-4">
      <p className="text-xs uppercase tracking-wider text-gold">
        {label}
      </p>

      <a
        href={`tel:${phone}`}
        className="mt-1 flex items-center gap-2 text-lg"
      >
        <Phone size={16} className="text-gold" />
        {phone}
      </a>

      <a
        href={waLink(wa, msg)}
        target="_blank"
        rel="noreferrer"
        className="mt-2 inline-flex items-center gap-2 text-sm text-gold hover:underline"
      >
        <WhatsAppIcon size={14} />
        {t("chatWa")}
      </a>
    </div>
  );

  const inner = (
    <>
      <Reveal>
        <h2 className="text-3xl text-gold md:text-4xl">
          {t("getInTouch")}
        </h2>

        <p className="mt-2 text-white/70">{t("getSub")}</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Row
            label={t("builder")}
            phone={settings.builder_phone}
            wa={bw}
            msg="Hello AADESH, I have a real estate enquiry."
          />

          <Row
            label={t("promoter")}
            phone={settings.land_promoter_phone}
            wa={lw}
            msg="Hello AADESH, I have a land project enquiry."
          />
        </div>

        <p className="mt-5 flex items-start gap-2 text-white/80">
          <MapPin size={18} className="mt-0.5 shrink-0 text-gold" />
          {settings.address}
        </p>

        {settings.instagram_url && (
          <a
            href={settings.instagram_url}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-2 text-white/80 hover:text-gold"
          >
            <Instagram size={18} />
            @tn_72_76_landpromoter
          </a>
        )}

        {!compact && (
          <div className="mt-6">
            <MapEmbed
              src={settings.google_maps_embed}
              query={settings.address}
              className="h-56"
            />
          </div>
        )}
      </Reveal>

      <Reveal delay={0.1}>
        <div className="rounded-2xl border border-gold/30 bg-deep/50 p-6">
          <ContactForm />
        </div>
      </Reveal>
    </>
  );

  if (embedded) {
    return (
      <div className="relative overflow-hidden bg-forest px-5 pb-28 pt-14 text-white lg:px-10 lg:pb-32">
        <img
          src="/foliage/leaves.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-10 w-56 rotate-90 opacity-25"
        />

        <div className="relative mx-auto grid max-w-3xl gap-8 xl:max-w-none xl:grid-cols-2 xl:pr-6">
          {inner}
        </div>
      </div>
    );
  }

  return (
    <section className="bg-forest py-20 text-white">
      <Container className="grid gap-10 lg:grid-cols-2">
        {inner}
      </Container>
    </section>
  );
}

export function TestimonialsAndContact() {
  return (
    <section className="grid lg:grid-cols-[0.8fr_1.2fr]">
      <TestimonialCarousel embedded />
      <ContactBlock compact embedded />
    </section>
  );
}
