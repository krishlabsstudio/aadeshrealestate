import { useLang } from "../../contexts/LangContext";
import { useFetch } from "../../hooks/useFetch";
import { Container, Counter, Reveal, SectionTitle } from "../../components/ui";
import StaticPage from "./StaticPage";

export default function About() {
  const { t } = useLang();
  const s = useFetch("/stats").data || {};
  const items = [[t("propertiesListed"), s.properties], [t("landProjectsCount"), s.projects], [t("plotsAvailable"), s.plots_available], [t("sold"), s.sold]];
  return (
    <StaticPage slug="about">
      <section className="bg-forest py-14 text-white"><Container>
        <SectionTitle light center title={t("whyUs")} sub={t("aboutIntro")} />
        <div className="grid grid-cols-2 gap-6 text-center md:grid-cols-4">
          {items.map(([k, v], i) => <Reveal key={k} delay={i * 0.08}><p className="font-serif text-5xl text-gold"><Counter to={v || 0} /></p><p className="mt-1 text-sm text-white/80">{k}</p></Reveal>)}
        </div>
        <div className="mt-10 grid gap-4 text-center text-sm md:grid-cols-2">
          <div className="rounded-lg border border-gold/30 p-4">{t("ownProjects")}</div><div className="rounded-lg border border-gold/30 p-4">{t("commissionProps")}</div>
        </div>
      </Container></section>
    </StaticPage>
  );
}
