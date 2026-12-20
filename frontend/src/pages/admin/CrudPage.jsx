import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pencil, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useFetch } from "../../hooks/useFetch";
import { api, uploadFile } from "../../services/api";

export const inp = "w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-gold focus:ring-1 focus:ring-gold";
const rowsOf = (d) => (Array.isArray(d) ? d : d?.items || []);

function Field({ f, value, onChange, token }) {
  const opts = useFetch(f.optionsFrom ? f.optionsFrom.endpoint : null, { token });
  const [busy, setBusy] = useState(false);
  const options = f.options || rowsOf(opts.data).map((r) => [r.id ?? r[f.optionsFrom?.value], f.optionsFrom.label(r)]);
  const label = <span className="mb-1 block text-xs font-medium text-gray-600">{f.label}{f.required && " *"}</span>;
  if (f.type === "checkbox") return <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />{f.label}</label>;
  if (f.type === "textarea") return <label className="block">{label}<textarea rows={f.rows || 3} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={inp} /></label>;
  if (f.type === "select") return (
    <label className="block">{label}<select value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={inp} required={f.required}>
      <option value="">{f.required ? "Select…" : "— none —"}</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select></label>);
  if (f.type === "multiselect") return (
    <div>{label}<div className="flex flex-wrap gap-2">{options.map(([v, l]) => { const on = (value || []).includes(v); return (
      <button type="button" key={v} onClick={() => onChange(on ? value.filter((x) => x !== v) : [...(value || []), v])} className={`rounded-full border px-3 py-1 text-xs ${on ? "border-forest bg-forest text-white" : "border-gray-300"}`}>{l}</button>); })}</div></div>);
  if (f.type === "image") return (
    <div>{label}<div className="flex items-center gap-3">
      {value && (/\.(mp4|webm)(\?|$)/.test(value) ? <video src={value} className="h-14 w-20 rounded object-cover" /> : <img src={value} alt="" className="h-14 w-20 rounded object-cover" />)}
      <label className="btn-sm cursor-pointer"><Upload size={14} />{busy ? "Uploading…" : "Upload"}
        <input type="file" hidden accept={f.accept || "image/*"} onChange={async (e) => { const file = e.target.files[0]; if (!file) return; setBusy(true); try { const r = await uploadFile(file, token, f.folder || "misc"); onChange(r.url); if (f.onUploaded) f.onUploaded(r); } catch (er) { alert(er.message); } setBusy(false); }} /></label>
      <input value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder="or paste URL" className={inp} />
    </div></div>);
  const type = { number: "number", date: "date", datetime: "datetime-local", password: "password" }[f.type] || "text";
  return <label className="block">{label}<input type={type} step={f.type === "number" ? "any" : undefined} value={value ?? ""} required={f.required} autoComplete="off" placeholder={f.placeholder} onChange={(e) => onChange(e.target.value)} className={inp} /></label>;
}

function MediaManager({ cfg, row, token, onChange }) {
  const [busy, setBusy] = useState(false);
  const reload = async () => onChange(await api(`${cfg.endpoint}/${row.id}`, { token }));
  const add = async (e) => {
    const files = [...e.target.files]; if (!files.length) return;
    setBusy(true);
    const form = new FormData(); files.forEach((f) => form.append("files", f));
    try { await api(`${cfg.endpoint}/${row.id}/media`, { method: "POST", token, form }); await reload(); } catch (er) { alert(er.message); }
    setBusy(false);
  };
  const del = async (m) => { if (!confirm("Delete this file?")) return; await api(`${cfg.endpoint}/${row.id}/media/${m.id}`, { method: "DELETE", token }); reload(); };
  return (
    <div className="mt-6 border-t pt-4"><p className="mb-2 text-sm font-semibold">Images & videos</p>
      <div className="flex flex-wrap gap-3">{(row.media || []).map((m) => (
        <div key={m.id} className="relative">{m.media_type === "video" ? <video src={m.url} className="h-20 w-28 rounded object-cover" /> : <img src={m.url} alt="" className="h-20 w-28 rounded object-cover" />}
          <button type="button" onClick={() => del(m)} className="absolute -right-2 -top-2 rounded-full bg-red-600 p-1 text-white"><X size={12} /></button></div>))}
        <label className="flex h-20 w-28 cursor-pointer flex-col items-center justify-center rounded border-2 border-dashed text-xs text-gray-500"><Upload size={16} />{busy ? "Uploading…" : "Add files"}<input type="file" hidden multiple accept="image/*,video/*" onChange={add} /></label>
      </div></div>
  );
}

export default function CrudPage({ cfg }) {
  const { token, can } = useAuth();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [err, setErr] = useState("");
  const params = new URLSearchParams({ page, size: 50 });
  if (q) params.set(cfg.searchParam || "q", q);
  if (cfg.filter && filter) params.set(cfg.filter.name, filter);
  const { data, loading, error, reload } = useFetch(`${cfg.endpoint}?${params}`, { token });
  const fopts = useFetch(cfg.filter ? cfg.filter.optionsFrom.endpoint : null, { token });
  const rows = rowsOf(data);
  const total = data?.total ?? rows.length;
  const canWrite = can(`${cfg.module}.write`), canDel = can(`${cfg.module}.delete`);

  const open = (row) => {
    const f = {};
    cfg.fields.forEach((fl) => { f[fl.name] = row ? (fl.initFrom ? fl.initFrom(row) : fl.type === "csv" ? (row[fl.name] || []).join(", ") : fl.type === "datetime" ? (row[fl.name] || "").slice(0, 16) : fl.type === "password" ? "" : row[fl.name]) : (fl.default ?? (fl.name === cfg.filter?.name && filter ? Number(filter) : fl.type === "checkbox" ? false : fl.type === "multiselect" ? [] : "")); });
    if (cfg.translations) {
      f.tr = { en: {}, ta: {} };
      ["en", "ta"].forEach((l) => cfg.translations.fields.forEach((tf) => { f.tr[l][tf.name] = row?.translations?.find((t) => t.lang === l)?.[tf.name] ?? ""; }));
    }
    setForm(f); setErr(""); setEditing(row || {});
  };
  const payload = () => {
    const p = {};
    cfg.fields.forEach((fl) => {
      let v = form[fl.name];
      if (fl.type === "number") v = v === "" || v == null ? null : Number(v);
      else if (fl.type === "checkbox") v = !!v;
      else if (fl.type === "csv") v = String(v || "").split(",").map((s) => s.trim()).filter(Boolean);
      else if (fl.type === "multiselect") v = (v || []).map(Number);
      else if (fl.type === "select" && (fl.numeric || fl.optionsFrom)) v = v === "" || v == null ? null : Number(v);
      else if (fl.type === "password") { if (!v) return; }
      else if (v === "" || v === undefined) v = fl.required ? "" : null;
      p[fl.name] = v;
    });
    if (cfg.translations) {
      p.translations = ["en", "ta"].map((l) => ({ lang: l, ...form.tr[l] })).filter((r) => cfg.translations.fields.some((tf) => (r[tf.name] || "").trim()));
    }
    return cfg.beforeSave ? cfg.beforeSave(p, editing) : p;
  };
  const save = async (e) => {
    e.preventDefault(); setErr("");
    try {
      const body = payload();
      const saved = editing.id ? await api(`${cfg.endpoint}/${editing.id}`, { method: "PUT", token, body })
        : await api(cfg.endpoint, { method: "POST", token, body });
      reload();
      if (!editing.id && cfg.media && saved?.id) { setEditing(saved); } else setEditing(null);
    } catch (er) { setErr(er.message); }
  };
  const del = async (r) => { if (!confirm("Delete this record permanently?")) return; try { await api(`${cfg.endpoint}/${r.id}`, { method: "DELETE", token }); reload(); } catch (er) { alert(er.message); } };
  useEffect(() => setPage(1), [q, filter]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto font-serif text-2xl text-forest">{cfg.title}</h1>
        {cfg.filter && <select value={filter} onChange={(e) => setFilter(e.target.value)} className={`${inp} !w-56`}><option value="">{cfg.filter.label}: All</option>{rowsOf(fopts.data).map((r) => <option key={r.id} value={r.id}>{cfg.filter.optionsFrom.label(r)}</option>)}</select>}
        {cfg.search !== false && <label className="relative"><Search size={14} className="absolute left-2 top-3 text-gray-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className={`${inp} !w-48 !pl-7`} /></label>}
        {canWrite && !cfg.readOnly && <button onClick={() => open(null)} className="btn-sm bg-forest text-white"><Plus size={14} />Add</button>}
      </div>
      {cfg.Top && <cfg.Top token={token} reload={reload} filter={filter} />}
      {error && <p className="mb-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-forest/5 text-xs uppercase text-gray-600"><tr>{cfg.columns.map((c) => <th key={c.label} className="px-3 py-2">{c.label}</th>)}<th className="px-3 py-2 text-right">Actions</th></tr></thead>
          <tbody>
            {loading && !data && <tr><td className="p-4" colSpan={99}>Loading…</td></tr>}
            {data && rows.length === 0 && <tr><td className="p-6 text-center text-gray-500" colSpan={99}>No records yet.</td></tr>}
            {rows.map((r) => (
              <tr key={r.id} className="border-t hover:bg-ivory/60">
                {cfg.columns.map((c) => { const v = c.render ? c.render(r) : r[c.key]; return <td key={c.label} className="max-w-[260px] truncate px-3 py-2">{typeof v === "boolean" ? (v ? "✓" : "–") : v ?? "—"}</td>; })}
                <td className="whitespace-nowrap px-3 py-2 text-right">
                  {(cfg.rowActions || []).filter((a) => !a.show || a.show(r)).map((a) => <button key={a.label} className="btn-sm mr-1 border" onClick={async () => { try { await a.run(r, { token, reload }); } catch (er) { alert(er.message); } }}>{a.label}</button>)}
                  {canWrite && !cfg.readOnly && <button aria-label="Edit" onClick={() => open(r)} className="p-1.5 text-forest"><Pencil size={15} /></button>}
                  {canDel && !cfg.readOnly && <button aria-label="Delete" onClick={() => del(r)} className="p-1.5 text-red-600"><Trash2 size={15} /></button>}
                </td>
              </tr>))}
          </tbody>
        </table>
      </div>
      {total > 50 && <div className="mt-3 flex items-center justify-center gap-3 text-sm"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-sm border disabled:opacity-40">Prev</button>{page} / {Math.ceil(total / 50)}<button disabled={page * 50 >= total} onClick={() => setPage(page + 1)} className="btn-sm border disabled:opacity-40">Next</button></div>}

      <AnimatePresence>
        {editing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/50 p-4">
            <motion.form onSubmit={save} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ duration: 0.3 }} className="my-8 w-full max-w-3xl rounded-xl bg-white p-6">
              <div className="mb-4 flex items-center justify-between"><h2 className="font-serif text-xl text-forest">{editing.id ? "Edit" : "Add"} {cfg.title}</h2><button type="button" onClick={() => setEditing(null)} aria-label="Close"><X /></button></div>
              <div className="grid gap-4 md:grid-cols-2">
                {cfg.fields.map((f) => <div key={f.name} className={f.wide || ["textarea", "image", "multiselect"].includes(f.type) ? "md:col-span-2" : ""}>
                  <Field f={f} token={token} value={form[f.name]} onChange={(v) => setForm((s) => ({ ...s, [f.name]: v }))} /></div>)}
              </div>
              {cfg.translations && ["en", "ta"].map((l) => (
                <fieldset key={l} className="mt-5 rounded-lg border p-4"><legend className="px-2 text-sm font-semibold text-forest">{l === "en" ? "English" : "தமிழ் (Tamil)"}</legend>
                  <div className="space-y-3">{cfg.translations.fields.map((tf) => <Field key={tf.name} f={{ ...tf, type: tf.type || "text" }} token={token} value={form.tr?.[l]?.[tf.name]} onChange={(v) => setForm((s) => ({ ...s, tr: { ...s.tr, [l]: { ...s.tr[l], [tf.name]: v } } }))} />)}</div></fieldset>))}
              {cfg.media && editing.id && <MediaManager cfg={cfg} row={editing} token={token} onChange={(r) => { setEditing(r); reload(); }} />}
              {cfg.media && !editing.id && <p className="mt-4 text-xs text-gray-500">Save first, then you can upload images and videos.</p>}
              {err && <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{err}</p>}
              <div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setEditing(null)} className="btn-sm border">Close</button><button className="btn-sm bg-forest text-white">Save</button></div>
            </motion.form>
          </motion.div>)}
      </AnimatePresence>
    </div>
  );
}
