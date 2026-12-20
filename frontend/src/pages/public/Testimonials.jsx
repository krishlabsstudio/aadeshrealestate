import { Quote } from "lucide-react";
import { useLang } from "../../contexts/LangContext";
import { useFetch } from "../../hooks/useFetch";
import useSeo from "../../hooks/useSeo";
import { Container, Empty, PageHeader, Reveal } from "../../components/ui";

export default function Testimonials() {
  const { t, lang } = useLang();
  useSeo(t("testimonials"));
  const list = useFetch("/testimonials").data || [];
  return (
    <>
      <PageHeader title={t("clients")} sub={t("clientsSub")} />
      <Container className="py-12">
        {!list.length ? <Empty text={t("noTestimonials")} /> : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {list.map((x, i) => (
              <Reveal key={x.id} delay={(i % 3) * 0.06}><div className="h-full rounded-xl border border-gold/30 bg-white p-6">
                <Quote className="text-gold" />
                <p className="mt-3 font-serif text-lg">“{(lang === "ta" && x.quote_ta) || x.quote_en}”</p>
                <div className="mt-4 flex items-center gap-3">{x.photo_url && <img src={x.photo_url} alt="" className="h-10 w-10 rounded-full object-cover" />}<span className="font-medium text-forest">{x.customer_name}</span></div>
                {x.is_sample && <span className="mt-2 inline-block rounded bg-gold/20 px-2 py-0.5 text-xs">{t("sample")}</span>}
              </div></Reveal>))}
          </div>)}
      </Container>
    </>
  );
}
