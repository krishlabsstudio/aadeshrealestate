
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, MapPin, Maximize, ArrowRight } from "lucide-react";
import { useLang } from "../contexts/LangContext";
import { useWishlist } from "../hooks/useFetch";
import { byLang, num, pick, price } from "../utils/format";

export default function PropertyCard({ p }) {
  const { lang, t } = useLang();
  const { ids, toggle } = useWishlist();
  const reduce = useReducedMotion();

  const img = p.media?.find((m) => m.media_type === "image")?.url;
  const liked = ids.includes(p.id);

  return (
    <motion.article
      whileHover={reduce ? undefined : { y: -7 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="group overflow-hidden rounded-xl border border-gold/20 bg-white shadow-sm transition-shadow duration-500 hover:shadow-xl"
    >
      {/* Property image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-forest/10">
        {img ? (
          <motion.img
            src={img}
            alt={pick(p.translations, lang, "title")}
            loading="lazy"
            whileHover={reduce ? undefined : { scale: 1.08 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-forest/40">
            AADESH
          </div>
        )}

        {/* Sale badge */}
        <span className="absolute bottom-3 left-3 rounded bg-green-700 px-2 py-1 text-xs font-medium text-white shadow">
          {t("forSale")}
        </span>

        {/* Wishlist */}
        <motion.button
          aria-label="Wishlist"
          aria-pressed={liked}
          whileTap={reduce ? undefined : { scale: 0.85 }}
          onClick={() => toggle(p.id)}
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 shadow-md transition-colors hover:bg-white"
        >
          <Heart
            size={17}
            className={
              liked
                ? "fill-red-500 text-red-500"
                : "text-charcoal transition-colors hover:text-red-500"
            }
          />
        </motion.button>
      </div>

      {/* Property details */}
      <div className="p-4">
        <p className="text-xs uppercase tracking-wider text-gold">
          {byLang(p.category, "name", lang)}
        </p>

        <h3 className="mt-1 line-clamp-1 text-lg text-forest transition-colors duration-300 group-hover:text-gold">
          {pick(p.translations, lang, "title")}
        </h3>

        <p className="mt-1 flex items-center gap-1 text-sm text-charcoal/70">
          <MapPin size={14} className="shrink-0 text-gold" />
          {p.location}
        </p>

        {p.area_sqft && (
          <p className="mt-1 flex items-center gap-1 text-sm text-charcoal/70">
            <Maximize size={14} className="shrink-0 text-gold" />
            {num(p.area_sqft)} {t("sqft")}
            {p.bedrooms ? ` | ${p.bedrooms} BHK` : ""}
          </p>
        )}

        <div className="mt-3 flex items-center justify-between border-t border-gold/10 pt-3">
          <span className="font-serif text-xl font-semibold text-forest">
            {price(p.price)}
          </span>

          <Link
            to={`/properties/${p.slug}`}
            aria-label={t("viewDetails")}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-white transition-all duration-300 hover:bg-gold hover:text-deep"
          >
            <motion.span
              whileHover={reduce ? undefined : { x: 3 }}
              transition={{ duration: 0.25 }}
            >
              <ArrowRight size={16} />
            </motion.span>
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
