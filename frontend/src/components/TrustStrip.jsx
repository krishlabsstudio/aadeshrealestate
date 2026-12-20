import { Handshake, Home as HomeIcon, MapPin, ShieldCheck } from "lucide-react";
import { useLang } from "../contexts/LangContext";

const ITEMS = [[HomeIcon, "hl1"], [ShieldCheck, "hl2"], [MapPin, "hl3"], [Handshake, "hl4"]];

/** Four-item trust strip. Lives INSIDE the hero, above the curved edge. */
export default function TrustStrip() {
  const { t } = useLang();
  return (
    <div className="border-y border-white/10 bg-deep/70 backdrop-blur-sm">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 px-5 py-3 md:grid-cols-4 md:py-4">
        {ITEMS.map(([I, k], i) => (
          <li key={k} className={`flex items-center justify-center gap-3 py-2 ${i % 2 === 0 ? "border-r border-white/10" : ""} md:border-r md:border-white/15 md:last:border-r-0`}>
            <I className="shrink-0 text-gold" size={30} strokeWidth={1.2} />
            <span className="text-xs text-white sm:text-sm">{t(k)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
