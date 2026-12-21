import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import WhatsAppIcon from "../components/WhatsAppIcon";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useLang } from "../contexts/LangContext";
import { waLink, waNumber } from "../utils/format";

export default function PublicLayout() {
  const { pathname } = useLocation();
  const { settings } = useLang();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname]);
  return (
    <>
      <Navbar />
      <AnimatePresence mode="wait">
        <motion.main key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className={`min-h-screen ${pathname === "/" ? "" : "pb-10"}`}>
          <Outlet />
        </motion.main>
      </AnimatePresence>
      <Footer />
      <a href={waLink(settings.builder_whatsapp || waNumber(settings.builder_phone), "Hello AADESH")} target="_blank" rel="noreferrer" aria-label="WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:scale-110">
        <WhatsAppIcon size={30} />
      </a>
    </>
  );
}
