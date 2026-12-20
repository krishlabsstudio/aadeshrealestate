import { Instagram as Ig } from "lucide-react";
import { useLang } from "../../contexts/LangContext";
import { useFetch } from "../../hooks/useFetch";
import useSeo from "../../hooks/useSeo";
import { ReelCard } from "../../components/HomeSections";
import { Container, Empty, PageHeader, Reveal } from "../../components/ui";

export default function Instagram() {
  const { t, settings } = useLang();
  useSeo(t("instagram"));
  const list = useFetch("/reels").data || [];
  return (
    <>
      <PageHeader title={t("reels")} sub={t("reelsSub")} />
      <Container className="py-12">
        {settings.instagram_url && <div className="mb-8 text-center"><a href={settings.instagram_url} target="_blank" rel="noreferrer" className="btn-gold"><Ig size={16} />@tn_72_76_landpromoter</a></div>}
        {!list.length ? <Empty text={t("noReels")} /> : <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{list.map((r, i) => <Reveal key={r.id} delay={(i % 4) * 0.05}><ReelCard r={r} /></Reveal>)}</div>}
      </Container>
    </>
  );
}
