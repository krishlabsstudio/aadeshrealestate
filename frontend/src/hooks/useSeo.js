import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { api } from "../services/api";
import { useLang } from "../contexts/LangContext";

export default function useSeo(fallbackTitle) {
  const { pathname } = useLocation();
  const { lang } = useLang();
  useEffect(() => {
    let on = true;
    if (fallbackTitle) document.title = `${fallbackTitle} | AADESH`;
    api(`/seo?path=${encodeURIComponent(pathname)}`).then((s) => {
      if (!on || !s?.path) return;
      const title = (lang === "ta" && s.title_ta) || s.title_en;
      const desc = (lang === "ta" && s.description_ta) || s.description_en;
      if (title) document.title = title;
      let m = document.querySelector('meta[name="description"]');
      if (!m) { m = document.createElement("meta"); m.name = "description"; document.head.appendChild(m); }
      if (desc) m.content = desc;
    }).catch(() => {});
    return () => { on = false; };
  }, [pathname, lang, fallbackTitle]);
}
