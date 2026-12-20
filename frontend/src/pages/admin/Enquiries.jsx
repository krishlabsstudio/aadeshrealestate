import { useState } from "react";
import { X } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useFetch } from "../../hooks/useFetch";
import { api } from "../../services/api";
import { fmtDate } from "../../utils/format";
import { inp } from "./CrudPage";

const STATUSES = ["NEW", "CONTACTED", "FOLLOW_UP", "SITE_VISIT", "CLOSED_WON", "CLOSED_LOST"];

function Detail({ id, onClose, onChanged }) {
  const { token, can } = useAuth();
  const { data, reload } = useFetch(`/admin/enquiries/${id}`, { token });
  const [note, setNote] = useState("");
  if (!data) return null;
  const canWrite = can("enquiries.write");
  const patch = async (qs) => { await api(`/admin/enquiries/${id}?${qs}`, { method: "PATCH", token }); reload(); onChanged(); };
  const addNote = async (e) => { e.preventDefault(); if (!note.trim()) return; await api(`/admin/enquiries/${id}/notes`, { method: "POST", token, body: { note } }); setNote(""); reload(); };
  return (
    <div className="fixed inset-0 z-[70] flex justify-end bg-black/40" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="h-full w-full max-w-md overflow-y-auto bg-white p-5">
        <div className="flex justify-between"><h2 className="font-serif text-xl text-forest">Enquiry #{data.id}</h2><button onClick={onClose} aria-label="Close"><X /></button></div>
        <p className="mt-3 font-medium">{data.customer.name}</p>
        <p className="text-sm"><a className="text-forest underline" href={`tel:${data.customer.phone}`}>{data.customer.phone}</a> {data.customer.email && `· ${data.customer.email}`}</p>
        <p className="mt-1 text-xs text-gray-500">{data.enquiry_type.replace("_", " ")} · {fmtDate(data.created_at)}</p>
        {data.message && <p className="mt-3 rounded bg-ivory p-3 text-sm">{data.message}</p>}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="text-xs">Status<select disabled={!canWrite} value={data.status} onChange={(e) => patch(`status=${e.target.value}`)} className={inp}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label className="text-xs">Next follow-up<input disabled={!canWrite} type="date" value={data.next_follow_up || ""} onChange={(e) => e.target.value && patch(`next_follow_up=${e.target.value}`)} className={inp} /></label>
        </div>
        <h3 className="mt-6 font-semibold">Notes</h3>
        {data.notes.length === 0 && <p className="text-sm text-gray-500">No notes yet.</p>}
        {data.notes.map((n) => <div key={n.id} className="mt-2 rounded border p-2 text-sm">{n.note}<p className="text-xs text-gray-400">{fmtDate(n.created_at)}</p></div>)}
        {canWrite && <form onSubmit={addNote} className="mt-3 space-y-2"><textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className={inp} placeholder="Add internal note…" /><button className="btn-sm bg-forest text-white">Add note</button></form>}
      </div>
    </div>
  );
}

export default function Enquiries() {
  const { token, can } = useAuth();
  const [status, setStatus] = useState("");
  const [sel, setSel] = useState(null);
  const { data, loading, error, reload } = useFetch(`/admin/enquiries${status ? `?status=${status}` : ""}`, { token });
  const del = async (id) => { if (confirm("Delete this enquiry?")) { await api(`/admin/enquiries/${id}`, { method: "DELETE", token }); reload(); } };
  return (
    <div>
      <div className="mb-4 flex items-center gap-3"><h1 className="mr-auto font-serif text-2xl text-forest">Enquiries</h1>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${inp} !w-44`}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
      {error && <p className="text-red-600">{error}</p>}
      <div className="overflow-x-auto rounded-lg border bg-white"><table className="w-full text-left text-sm">
        <thead className="bg-forest/5 text-xs uppercase text-gray-600"><tr><th className="px-3 py-2">Customer</th><th>Phone</th><th>Type</th><th>Message</th><th>Status</th><th>Follow-up</th><th>Received</th><th /></tr></thead>
        <tbody>{loading && !data && <tr><td className="p-4" colSpan={8}>Loading…</td></tr>}
          {data?.length === 0 && <tr><td className="p-6 text-center text-gray-500" colSpan={8}>No enquiries yet.</td></tr>}
          {(data || []).map((e) => (
            <tr key={e.id} className="cursor-pointer border-t hover:bg-ivory/60" onClick={() => setSel(e.id)}>
              <td className="px-3 py-2">{e.name}</td><td>{e.phone}</td><td>{e.type.replace("_", " ")}</td><td className="max-w-[200px] truncate">{e.message}</td><td>{e.status}</td><td>{e.next_follow_up || "—"}</td><td>{fmtDate(e.created_at)}</td>
              <td onClick={(ev) => ev.stopPropagation()}>{can("enquiries.delete") && <button onClick={() => del(e.id)} className="px-2 text-red-600">Delete</button>}</td></tr>))}</tbody></table></div>
      {sel && <Detail id={sel} onClose={() => setSel(null)} onChanged={reload} />}
    </div>
  );
}
