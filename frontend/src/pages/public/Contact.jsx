import { useLang } from "../../contexts/LangContext";
import useSeo from "../../hooks/useSeo";
import { ContactBlock } from "../../components/HomeSections";
import { PageHeader } from "../../components/ui";

export default function Contact() {
  const { t } = useLang();
  useSeo(t("contact"));
  return (<><PageHeader title={t("contact")} sub={t("getSub")} /><ContactBlock /></>);
}
