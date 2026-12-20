import { useEffect, useState } from "react";
import { Bars } from "./Dashboard";
import { useAuth } from "../../contexts/AuthContext";
import { useFetch } from "../../hooks/useFetch";
import { api } from "../../services/api";
import { fmtDate, price } from "../../utils/format";
import { inp } from "./CrudPage";
import { uploadFile } from "../../services/api";

const Table = ({ head, children, empty }) => (
  <div className="overflow-x-auto rounded-lg border bg-white"><table className="w-full text-left text-sm"><thead className="bg-forest/5 text-xs uppercase text-gray-600"><tr>{head.map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr></thead>
    <tbody>{children}{empty && <tr><td colSpan={99} className="p-6 text-center text-gray-500">{empty}</td></tr>}</tbody></table></div>
);
const H = ({ children }) => <h1 className="mb-4 font-serif text-2xl text-forest">{children}</h1>;

export function FollowUps() {
  const { token, can } = useAuth();
  const { data, loading, reload } = useFetch("/admin/follow-ups", { token });
  const set = async (id, qs) => { await api(`/admin/enquiries/${id}?${qs}`, { method: "PATCH", token }); reload(); };
  return (
    <div><H>Follow-ups</H>
      <Table head={["Customer", "Phone", "Interest", "Due", "Status", ""]} empty={!loading && data?.length === 0 && "No scheduled follow-ups."}>
        {(data || []).map((f) => (
          <tr key={f.id} className={`border-t ${f.overdue ? "bg-red-50" : ""}`}><td className="px-3 py-2">{f.name}</td><td><a className="text-forest underline" href={`tel:${f.phone}`}>{f.phone}</a></td><td>{f.interest || "—"}</td>
            <td>{f.next_follow_up}{f.overdue && <b className="ml-2 text-red-600">Overdue</b>}</td><td>{f.status}</td>
            <td>{can("enquiries.write") && <><button className="btn-sm border mr-1" onClick={() => set(f.id, "status=CONTACTED")}>Mark contacted</button><button className="btn-sm border" onClick={() => set(f.id, "status=CLOSED_WON")}>Won</button></>}</td></tr>))}
      </Table></div>
  );
}

export function SalesTeam() {
  const { token } = useAuth();
  const { data, loading } = useFetch("/admin/sales-team", { token });
  return (
    <div><H>Sales Team</H><p className="mb-3 text-sm text-gray-600">Add sales members under <b>Admin Users</b> with the “sales” role.</p>
      <Table head={["Name", "Email", "Active", "Assigned enquiries", "Last login"]} empty={!loading && data?.items.length === 0 && "No sales team members yet."}>
        {(data?.items || []).map((u) => <tr key={u.id} className="border-t"><td className="px-3 py-2">{u.name}</td><td>{u.email}</td><td>{u.is_active ? "✓" : "–"}</td><td>{u.assigned_enquiries}</td><td>{fmtDate(u.last_login_at)}</td></tr>)}
      </Table></div>
  );
}

export function Reports() {
  const { token } = useAuth();
  const [range, setRange] = useState({ start: "", end: "" });
  const qs = new URLSearchParams(Object.entries(range).filter(([, v]) => v)).toString();
  const { data, loading, error } = useFetch(`/admin/reports?${qs}`, { token });
  const Card = ({ k, v }) => <div className="rounded-xl border-l-4 border-gold bg-white p-4 shadow-sm"><p className="text-xs text-gray-500">{k}</p><p className="font-serif text-2xl text-forest">{v}</p></div>;
  return (
    <div><H>Reports & Analytics</H>
      <div className="mb-4 flex flex-wrap gap-3 text-sm"><label>From <input type="date" value={range.start} onChange={(e) => setRange({ ...range, start: e.target.value })} className={`${inp} !w-40`} /></label>
        <label>To <input type="date" value={range.end} onChange={(e) => setRange({ ...range, end: e.target.value })} className={`${inp} !w-40`} /></label></div>
      {error && <p className="text-red-600">{error}</p>}
      {loading && !data && <p>Loading…</p>}
      {data && <>
        <p className="mb-3 text-sm text-gray-500">Range: {data.range[0]} → {data.range[1]}</p>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4"><Card k="Enquiries" v={data.enquiries_total} /><Card k="Conversion rate" v={`${data.conversion_rate}%`} /><Card k="Bookings" v={data.bookings_total} /><Card k="Verified payments" v={price(data.verified_payments)} /></div>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {[["Enquiries by type", data.enquiries_by_type], ["Enquiries by status", data.enquiries_by_status], ["Plots by status", data.plots_by_status], ["Properties by availability", data.properties_by_availability]].map(([t, d]) => (
            <div key={t} className="rounded-xl bg-white p-4 shadow-sm"><h3 className="mb-3 font-semibold">{t}</h3><Bars data={Object.entries(d)} color="#C6A568" /></div>))}
        </div></>}
    </div>
  );
}

export function Notifications() {
  const { token, can } = useAuth();
  const { data, reload } = useFetch("/admin/notifications", { token });
  const call = async (path, method = "POST") => { await api(`/admin/notifications${path}`, { method, token }); reload(); };
  return (
    <div><div className="flex items-center"><H>Notifications</H>{can("notifications.write") && <button onClick={() => call("/read-all")} className="btn-sm ml-auto border">Mark all read</button>}</div>
      <div className="space-y-2">{data?.items.length === 0 && <p className="text-gray-500">No notifications.</p>}
        {(data?.items || []).map((n) => (
          <div key={n.id} className={`flex items-center justify-between rounded-lg border p-3 ${n.is_read ? "bg-white" : "border-gold bg-gold/10"}`}>
            <div><p className="font-medium">{n.title}</p><p className="text-sm text-gray-600">{n.body}</p><p className="text-xs text-gray-400">{fmtDate(n.created_at)}</p></div>
            {can("notifications.write") && <div className="flex gap-2">{!n.is_read && <button className="btn-sm border" onClick={() => call(`/${n.id}/read`)}>Read</button>}<button className="btn-sm border text-red-600" onClick={() => call(`/${n.id}`, "DELETE")}>Delete</button></div>}
          </div>))}</div></div>
  );
}

export function ActivityLogs() {
  const { token } = useAuth();
  const [page, setPage] = useState(1);
  const { data } = useFetch(`/admin/activity-logs?page=${page}&size=50`, { token });
  return (
    <div><H>Activity Logs</H>
      <Table head={["When", "Admin", "Action", "Entity", "ID"]} empty={data?.items.length === 0 && "No activity recorded yet."}>
        {(data?.items || []).map((l) => <tr key={l.id} className="border-t"><td className="px-3 py-2">{fmtDate(l.created_at)}</td><td>{l.admin_name}</td><td>{l.action}</td><td>{l.entity}</td><td>{l.entity_id ?? "—"}</td></tr>)}</Table>
      <div className="mt-3 flex justify-center gap-3 text-sm"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-sm border disabled:opacity-40">Prev</button><span>{page}</span><button disabled={!data || page * 50 >= data.total} onClick={() => setPage(page + 1)} className="btn-sm border disabled:opacity-40">Next</button></div></div>
  );
}

export function Roles() {
  const { token, can } = useAuth();
  const roles = useFetch("/admin/roles", { token });
  const perms = useFetch("/admin/permissions", { token }).data || [];
  const [edit, setEdit] = useState(null);
  const [err, setErr] = useState("");
  const modules = [...new Set(perms.filter((p) => p !== "*").map((p) => p.split(".")[0]))];
  const save = async (e) => {
    e.preventDefault(); setErr("");
    try {
      const body = { name: edit.name, permissions: edit.permissions };
      if (edit.id) await api(`/admin/roles/${edit.id}`, { method: "PUT", token, body }); else await api("/admin/roles", { method: "POST", token, body });
      setEdit(null); roles.reload();
    } catch (er) { setErr(er.message); }
  };
  const del = async (r) => { if (!confirm(`Delete role ${r.name}?`)) return; try { await api(`/admin/roles/${r.id}`, { method: "DELETE", token }); roles.reload(); } catch (er) { alert(er.message); } };
  const toggle = (c) => setEdit((s) => ({ ...s, permissions: s.permissions.includes(c) ? s.permissions.filter((x) => x !== c) : [...s.permissions, c] }));
  return (
    <div><div className="flex items-center"><H>Roles & Permissions</H>{can("roles.write") && <button onClick={() => setEdit({ name: "", permissions: [] })} className="btn-sm ml-auto bg-forest text-white">Add role</button>}</div>
      <Table head={["Role", "Permissions", ""]}>
        {(roles.data?.items || []).map((r) => <tr key={r.id} className="border-t"><td className="px-3 py-2 font-medium">{r.name}</td><td className="max-w-md truncate text-xs text-gray-600">{r.permissions.join(", ")}</td>
          <td className="text-right">{can("roles.write") && r.name !== "super_admin" && <button className="btn-sm border mr-1" onClick={() => setEdit(r)}>Edit</button>}{can("roles.delete") && r.name !== "super_admin" && <button className="btn-sm border text-red-600" onClick={() => del(r)}>Delete</button>}</td></tr>)}</Table>
      {edit && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/50 p-4">
          <form onSubmit={save} className="my-8 w-full max-w-3xl rounded-xl bg-white p-6">
            <h2 className="mb-4 font-serif text-xl text-forest">{edit.id ? "Edit" : "New"} role</h2>
            <input required value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} placeholder="Role name" className={inp} />
            <div className="mt-4 grid gap-2 md:grid-cols-2">{modules.map((m) => (
              <div key={m} className="rounded border p-2"><p className="text-sm font-semibold capitalize">{m.replace("_", " ")}</p>
                <div className="flex gap-4 text-sm">{["read", "write", "delete"].map((a) => <label key={a} className="flex items-center gap-1"><input type="checkbox" checked={edit.permissions.includes(`${m}.${a}`)} onChange={() => toggle(`${m}.${a}`)} />{a}</label>)}</div></div>))}</div>
            {err && <p className="mt-3 text-sm text-red-600">{err}</p>}
            <div className="mt-5 flex justify-end gap-3"><button type="button" onClick={() => setEdit(null)} className="btn-sm border">Cancel</button><button className="btn-sm bg-forest text-white">Save</button></div>
          </form></div>)}
    </div>
  );
}

const SETTING_FIELDS = [
  ["company_name", "Company name"], ["logo_url", "Logo", "image"], ["hero_image_url", "Homepage hero image (night-time luxury house)", "image"],
  ["builder_phone", "Real estate / builder number"], ["builder_whatsapp", "Builder WhatsApp (digits, e.g. 919865553084)"],
  ["land_promoter_phone", "Land promoter number"], ["land_promoter_whatsapp", "Land promoter WhatsApp (digits)"],
  ["email", "Email"], ["address", "Address"], ["instagram_url", "Instagram URL"], ["facebook_url", "Facebook URL"], ["youtube_url", "YouTube URL"],
  ["google_maps_url", "Google Maps link"], ["google_maps_embed", "Google Maps embed URL (iframe src)"], ["seo_title", "Default SEO title"], ["seo_description", "Default SEO description"],
];

export function WebsiteSettings() {
  const { token, can } = useAuth();
  const pub = useFetch("/settings").data;
  const adm = useFetch("/admin/settings", { token }).data;
  const [f, setF] = useState(null);
  const [msg, setMsg] = useState("");
  useEffect(() => { if (pub && adm) setF({ ...pub, ...adm }); }, [pub, adm]);
  if (!f) return <p>Loading…</p>;
  const save = async (e) => {
    e.preventDefault();
    try { await api("/admin/settings", { method: "PUT", token, body: Object.fromEntries(SETTING_FIELDS.map(([k]) => [k, f[k] ?? ""])) }); setMsg("Saved ✓"); } catch (er) { setMsg(er.message); }
  };
  return (
    <form onSubmit={save} className="max-w-3xl"><H>Website Settings</H>
      <div className="grid gap-4 rounded-xl bg-white p-5 md:grid-cols-2">
        {SETTING_FIELDS.map(([k, label, type]) => (
          <label key={k} className={`block text-xs font-medium text-gray-600 ${type === "image" || k === "address" || k === "seo_description" ? "md:col-span-2" : ""}`}>{label}
            {type === "image" ? (
              <div className="mt-1 flex items-center gap-3">{f[k] && <img src={f[k]} alt="" className="h-12 rounded" />}
                <input type="file" accept="image/*" onChange={async (e) => { const file = e.target.files[0]; if (file) { try { const r = await uploadFile(file, token, "settings"); setF({ ...f, [k]: r.url }); } catch (er) { alert(er.message); } } }} />
                <input className={inp} value={f[k] || ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} placeholder="or paste URL" /></div>
            ) : <input className={`${inp} mt-1`} value={f[k] || ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} />}
          </label>))}
      </div>
      {can("settings.write") && <button className="btn-sm mt-4 bg-forest text-white">Save settings</button>}<span className="ml-3 text-sm">{msg}</span>
    </form>
  );
}
