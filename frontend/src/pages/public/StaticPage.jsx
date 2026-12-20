import { useLang } from "../../contexts/LangContext";
import { useFetch } from "../../hooks/useFetch";
import useSeo from "../../hooks/useSeo";
import { Container, Empty, PageHeader, Spinner } from "../../components/ui";
import { pick } from "../../utils/format";

export default function StaticPage({ slug, children }) {
  const { t, lang } = useLang();
  const { data, loading, error } = useFetch(`/pages/${slug}`);
  const title = data ? pick(data.translations, lang, "title") : "";
  useSeo(title);
  return (
    <>
      <PageHeader title={title || t("loading")} />
      <Container className="max-w-3xl py-12">
        {loading ? <Spinner /> : error ? <Empty text={t("notFound")} /> : (
          <div className="space-y-4 leading-relaxed text-charcoal/85">{pick(data.translations, lang, "content").split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>)}</div>)}
      </Container>
      {children}
    </>
  );
}
