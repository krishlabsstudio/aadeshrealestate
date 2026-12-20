import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useLang } from "../../contexts/LangContext";
import { useFetch } from "../../hooks/useFetch";
import useSeo from "../../hooks/useSeo";
import { Container, Empty, PageHeader, Reveal } from "../../components/ui";

export default function Gallery() {
  const { t } = useLang();
  useSeo(t("gallery"));
  const list = useFetch("/gallery").data || [];
  const [open, setOpen] = useState(null);
  return (
    <>
      <PageHeader title={t("gallery")} />
      <Container className="py-12">
        {!list.length ? <Empty text={t("noGallery")} /> : (
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {list.map((g, i) => (
              <Reveal key={g.id} delay={(i % 3) * 0.05} className="mb-4 break-inside-avoid">
                <button onClick={() => setOpen(g)} className="group relative block w-full overflow-hidden rounded-xl">
                  {g.media_type === "video" ? <video src={g.url} muted className="w-full" /> : <img src={g.url} alt={g.caption || ""} loading="lazy" className="w-full transition duration-700 group-hover:scale-105" />}
                </button>
              </Reveal>))}
          </div>)}
      </Container>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4" onClick={() => setOpen(null)}>
            <button className="absolute right-4 top-4 text-white" aria-label="Close"><X /></button>
            <motion.div initial={{ scale: 0.92 }} animate={{ scale: 1 }} exit={{ scale: 0.92 }} onClick={(e) => e.stopPropagation()} className="max-h-full max-w-5xl">
              {open.media_type === "video" ? <video src={open.url} controls autoPlay className="max-h-[85vh]" /> : <img src={open.url} alt="" className="max-h-[85vh] rounded" />}
              {open.caption && <p className="mt-2 text-center text-white/80">{open.caption}</p>}
            </motion.div>
          </motion.div>)}
      </AnimatePresence>
    </>
  );
}
