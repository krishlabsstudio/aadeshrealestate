import { motion } from "framer-motion";
import { useAuth } from "../../contexts/AuthContext";
import { useFetch } from "../../hooks/useFetch";
import { fmtDate } from "../../utils/format";

export const Bars = ({ data, color = "#153D2B" }) => {
  const max = Math.max(1, ...data.map(([, v]) => v));
  return (
    <div className="space-y-2">{data.length === 0 && <p className="text-sm text-gray-500">No data yet.</p>}
      {data.map(([k, v]) => (
        <div key={k} className="flex items-center gap-2 text-xs"><span className="w-28 shrink-0 truncate">{k}</span>
          <div className="h-4 flex-1 rounded bg-gray-100"><motion.div initial={{ width: 0 }} animate={{ width: `${(v / max) * 100}%` }} transition={{ duration: 0.8 }} className="h-4 rounded" style={{ background: color }} /></div><b className="w-8 text-right">{v}</b></div>))}
    </div>
  );
};

const LABELS = { total_properties: "Total Properties", active_properties: "Active Properties", own_projects: "Own Projects", commission_properties: "Commission Properties", total_land_projects: "Land Projects", available_plots: "Available Plots", sold_properties: "Sold Properties", total_enquiries: "Total Enquiries", pending_follow_ups: "Pending Follow-ups", scheduled_site_visits: "Scheduled Site Visits", confirmed_bookings: "Confirmed Bookings" };

export default function Dashboard() {
  const { token } = useAuth();
  const { data, loading, error } = useFetch("/admin/dashboard", { token });
  if (loading && !data) return <p>Loading…</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  return (
    <div>
      <h1 className="mb-4 font-serif text-2xl text-forest">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {Object.entries(data.kpis).map(([k, v], i) => (
          <motion.div key={k} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="rounded-xl border-l-4 border-gold bg-white p-4 shadow-sm">
            <p className="text-xs text-gray-500">{LABELS[k] || k}</p><p className="font-serif text-3xl text-forest">{v}</p></motion.div>))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl bg-white p-4 shadow-sm"><h3 className="mb-3 font-semibold">Enquiries (last 6 months)</h3><Bars data={data.enquiries_by_month} color="#C6A568" /></div>
        <div className="rounded-xl bg-white p-4 shadow-sm"><h3 className="mb-3 font-semibold">Enquiries by status</h3><Bars data={Object.entries(data.enquiries_by_status)} /></div>
        <div className="rounded-xl bg-white p-4 shadow-sm"><h3 className="mb-3 font-semibold">Properties by category</h3><Bars data={Object.entries(data.properties_by_category)} /></div>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl bg-white p-4 shadow-sm"><h3 className="mb-3 font-semibold">Recent enquiries</h3>
          {data.recent_enquiries.length === 0 ? <p className="text-sm text-gray-500">None yet.</p> : data.recent_enquiries.map((e) => <div key={e.id} className="flex justify-between border-b py-2 text-sm"><span>{e.name} · {e.phone}</span><span className="text-gray-500">{e.type.replace("_", " ")} · {e.status}</span></div>)}</div>
        <div className="rounded-xl bg-white p-4 shadow-sm"><h3 className="mb-3 font-semibold">Recent activity</h3>
          {data.recent_activity.length === 0 ? <p className="text-sm text-gray-500">None yet.</p> : data.recent_activity.map((a) => <div key={a.id} className="flex justify-between border-b py-2 text-sm"><span>{a.action} {a.entity} {a.entity_id ?? ""}</span><span className="text-gray-500">{fmtDate(a.created_at)}</span></div>)}</div>
      </div>
    </div>
  );
}
