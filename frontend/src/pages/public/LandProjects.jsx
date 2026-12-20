import { Link } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import { useLang } from "../../contexts/LangContext";
import { useFetch } from "../../hooks/useFetch";
import useSeo from "../../hooks/useSeo";
import { Container, Empty, PageHeader, Reveal, Spinner } from "../../components/ui";
import { pick } from "../../utils/format";

export default function LandProjects() {
  const { t, lang } = useLang();
  useSeo(t("projects"));
  const { data, loading } = useFetch("/land-projects");
  return (
    <>
      <PageHeader title={t("landProjects")} sub={t("landSub")} />
      <Container className="py-12">
        {loading ? <Spinner /> : !data?.length ? <Empty text={t("noProjects")} /> : (
          <div className="grid gap-8 md:grid-cols-2">
            {data.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.05}>
                <Link to={`/land-projects/${p.slug}`} className="group block overflow-hidden rounded-2xl border border-gold/30 bg-white shadow-sm hover:shadow-xl">
                  <div className="relative aspect-[16/9] overflow-hidden bg-forest">
                    {p.cover_image_url && <img src={p.cover_image_url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
                    <span className="absolute left-3 top-3 rounded-full bg-deep/85 px-3 py-1 text-xs text-gold">{t(p.status)}</span>
                  </div>
                  <div className="p-5">
                    <h3 className="text-2xl text-forest">{pick(p.translations, lang, "name")}</h3>
                    <p className="mt-1 flex items-center gap-1 text-sm text-charcoal/70"><MapPin size={14} />{p.location}</p>
                    <p className="mt-2 line-clamp-2 text-sm text-charcoal/80">{pick(p.translations, lang, "description")}</p>
                    <div className="mt-4 flex items-center justify-between text-sm">
                      <span>{t("totalPlots")}: <b>{p.total_plots}</b> · {t("availablePlots")}: <b className="text-green-700">{p.available_plots}</b></span>
                      <span className="flex items-center gap-1 text-forest">{t("exploreProject")} <ArrowRight size={14} /></span>
                    </div>
                  </div>
                </Link>
              </Reveal>))}
          </div>)}
      </Container>
    </>
  );
}
