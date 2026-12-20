import { createContext, useContext, useEffect, useState } from "react";
import { T } from "../utils/i18n";
import { getSettings } from "../services/api";

const Ctx = createContext({ lang: "en", t: (k) => k, settings: {} });
export const useLang = () => useContext(Ctx);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem("lang") || "en");
  const [settings, setSettings] = useState({});
  useEffect(() => {
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => { getSettings().then(setSettings).catch(() => {}); }, []);
  return <Ctx.Provider value={{ lang, setLang, settings, t: (k) => T[lang][k] ?? T.en[k] ?? k }}>{children}</Ctx.Provider>;
}
