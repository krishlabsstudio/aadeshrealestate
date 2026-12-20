import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { sendEnquiry } from "../services/api";
import { useLang } from "../contexts/LangContext";

const input = "w-full rounded border border-white/20 bg-white px-3 py-2.5 text-sm text-charcoal outline-none focus:ring-2 focus:ring-gold";

export default function ContactForm({ propertyId, projectId, defaultMessage = "", defaultType = "REAL_ESTATE", showType = true, dark = true }) {
  const { t } = useLang();
  const [f, setF] = useState({ name: "", phone: "", email: "", enquiry_type: defaultType, interest: "", message: defaultMessage });
  const [state, setState] = useState("idle");
  useEffect(() => setF((x) => ({ ...x, message: defaultMessage })), [defaultMessage]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setState("sending");
    try {
      await sendEnquiry({ ...f, email: f.email || null, interest: f.interest || null, message: f.message || null, property_id: propertyId || null, project_id: projectId || null });
      setState("sent");
      setF({ ...f, name: "", phone: "", email: "", message: "" });
    } catch { setState("error"); }
  };
  return (
    <form onSubmit={submit} className="space-y-3">
      {showType && (
        <select value={f.enquiry_type} onChange={set("enquiry_type")} className={input}>
          <option value="REAL_ESTATE">{t("realEstate")}</option>
          <option value="LAND_PROMOTION">{t("landPromotion")}</option>
        </select>
      )}
      <input required minLength={2} value={f.name} onChange={set("name")} placeholder={t("name")} className={input} />
      <input required minLength={7} value={f.phone} onChange={set("phone")} placeholder={t("phone")} inputMode="tel" className={input} />
      <input type="email" value={f.email} onChange={set("email")} placeholder={t("email")} className={input} />
      <textarea rows={3} value={f.message} onChange={set("message")} placeholder={t("message")} className={input} />
      <button disabled={state === "sending"} className="btn-gold w-full justify-center disabled:opacity-60"><Send size={16} />{t("send")}</button>
      {state === "sent" && <p className={dark ? "text-sm text-gold" : "text-sm text-green-700"}>{t("sent")}</p>}
      {state === "error" && <p className="text-sm text-red-400">{t("failed")}</p>}
    </form>
  );
}
