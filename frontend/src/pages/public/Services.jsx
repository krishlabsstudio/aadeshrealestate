import { Building2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useLang } from "../../contexts/LangContext";
import { useFetch } from "../../hooks/useFetch";
import useSeo from "../../hooks/useSeo";
import { ICONS } from "../../components/HomeSections";
import { Container, Empty, PageHeader, Reveal } from "../../components/ui";
import { pick } from "../../utils/format";

export default function Services() {
  const { t, lang } = useLang();
  useSeo(t("services"));
  const list = useFetch("/services").data || [];
  return (
    <>
      <PageHeader title={t("ourServices")} sub={t("servicesSub")} />
      <Container className="py-14">
        {!list.length ? <Empty text={t("noServices")} /> : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {list.map((s, i) => { const I = ICONS[s.icon] || Building2; return (
              <Reveal key={s.id} delay={i * 0.06}><div className="h-full rounded-xl border border-gold/30 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-forest text-gold"><I size={24} strokeWidth={1.4} /></div>
                <h3 className="mt-4 text-xl text-forest">{pick(s.translations, lang, "title")}</h3>
                <p className="mt-2 text-sm text-charcoal/75">{pick(s.translations, lang, "description")}</p>
              </div></Reveal>); })}
          </div>)}
        <div className="mt-12 text-center"><Link to="/contact" className="btn-gold">{t("expert")}</Link></div>
      </Container>
    </>
  );
}
