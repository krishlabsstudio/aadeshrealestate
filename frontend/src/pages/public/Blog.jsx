import { Link, useParams, useSearchParams } from "react-router-dom";
import { useLang } from "../../contexts/LangContext";
import { useFetch } from "../../hooks/useFetch";
import useSeo from "../../hooks/useSeo";
import { Container, Empty, PageHeader, Reveal, Spinner } from "../../components/ui";
import { byLang, pick } from "../../utils/format";

export function Blog() {
  const { t, lang } = useLang();
  useSeo(t("blog"));
  const [sp, setSp] = useSearchParams();
  const cat = sp.get("category") || "";
  const cats = useFetch("/blog-categories").data || [];
  const { data, loading } = useFetch(`/blogs?size=12${cat ? `&category=${cat}` : ""}`);
  return (
    <>
      <PageHeader title={t("blog")} />
      <Container className="py-12">
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          <button onClick={() => setSp({})} className={`rounded-full border px-4 py-1 text-sm ${!cat ? "bg-forest text-white" : "border-gold/40"}`}>{t("all")}</button>
          {cats.map((c) => <button key={c.id} onClick={() => setSp({ category: c.slug })} className={`rounded-full border px-4 py-1 text-sm ${cat === c.slug ? "bg-forest text-white" : "border-gold/40"}`}>{byLang(c, "name", lang)}</button>)}
        </div>
        {loading ? <Spinner /> : !data?.items.length ? <Empty text={t("noPosts")} /> : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.items.map((b, i) => (
              <Reveal key={b.id} delay={(i % 3) * 0.06}><Link to={`/blog/${b.slug}`} className="group block h-full overflow-hidden rounded-xl border border-gold/30 bg-white">
                <div className="aspect-[16/10] overflow-hidden bg-forest/10">{b.cover_url && <img src={b.cover_url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />}</div>
                <div className="p-5"><h3 className="text-xl text-forest">{pick(b.translations, lang, "title")}</h3>
                  <p className="mt-2 line-clamp-3 text-sm text-charcoal/75">{pick(b.translations, lang, "excerpt")}</p>
                  <span className="mt-3 inline-block text-sm text-gold">{t("readMore")} →</span></div>
              </Link></Reveal>))}
          </div>)}
      </Container>
    </>
  );
}

export function BlogDetail() {
  const { slug } = useParams();
  const { t, lang } = useLang();
  const { data: b, loading, error } = useFetch(`/blogs/${slug}`);
  useSeo(b ? pick(b.translations, lang, "title") : "");
  if (loading) return <div className="pt-32"><Spinner /></div>;
  if (error || !b) return <Container className="pb-20 pt-40"><Empty text={t("notFound")} /></Container>;
  return (
    <Container className="max-w-3xl pb-20 pt-32">
      <Link to="/blog" className="text-sm text-gold">← {t("blog")}</Link>
      <h1 className="mt-3 text-4xl text-forest">{pick(b.translations, lang, "title")}</h1>
      <p className="mt-2 text-sm text-charcoal/60">{b.author} {b.published_at && `· ${new Date(b.published_at).toLocaleDateString()}`}</p>
      {b.cover_url && <img src={b.cover_url} alt="" className="mt-6 w-full rounded-xl" />}
      <div className="mt-6 space-y-4 leading-relaxed text-charcoal/85">{pick(b.translations, lang, "content").split(/\n\n+/).map((para, i) => <p key={i}>{para}</p>)}</div>
    </Container>
  );
}
