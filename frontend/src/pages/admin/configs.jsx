import { useState } from "react";
import { api } from "../../services/api";
import { fmtDate, price } from "../../utils/format";

const ownerOpts = [["OWN_PROJECT", "Own Project"], ["COMMISSION", "Commission"]];
const availOpts = [["AVAILABLE", "Available"], ["UNDER_NEGOTIATION", "Under Negotiation"], ["BOOKED", "Booked"], ["SOLD", "Sold"]];
const title = (r) => r.translations?.find((t) => t.lang === "en")?.title || r.translations?.[0]?.title || r.slug;
const projName = (r) => r.translations?.find((t) => t.lang === "en")?.name || r.translations?.[0]?.name || r.slug;
const custLabel = (r) => `${r.name} (${r.phone})`;
const act = (label, fn, show) => ({ label, show, run: async (r, { token, reload }) => { await fn(r, token); reload(); } });
const patch = (r, token, qs) => api(`/admin/properties/${r.id}/flags?${qs}`, { method: "PATCH", token });

function BulkPlots({ token, reload, filter }) {
  const [f, setF] = useState({ prefix: "", start: 1, count: 10, dimensions: "", area_sqft: "", price: "", facing: "" });
  const [msg, setMsg] = useState("");
  if (!filter) return <p className="mb-3 text-sm text-gray-500">Select a project in the filter to add plots in bulk.</p>;
  const s = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const go = async (e) => {
    e.preventDefault();
    try {
      const r = await api(`/admin/land-projects/${filter}/plots/bulk`, { method: "POST", token, body: { ...f, start: +f.start, count: +f.count, area_sqft: f.area_sqft ? +f.area_sqft : null, price: f.price ? +f.price : null, dimensions: f.dimensions || null, facing: f.facing || null } });
      setMsg(`${r.created} plots created`); reload();
    } catch (er) { setMsg(er.message); }
  };
  const i = "rounded border px-2 py-1.5 text-sm";
  return (
    <form onSubmit={go} className="mb-4 flex flex-wrap items-end gap-2 rounded-lg border bg-white p-3">
      <b className="w-full text-sm">Bulk-create plots</b>
      <input placeholder="Prefix (e.g. A-)" value={f.prefix} onChange={s("prefix")} className={`${i} w-28`} />
      <input type="number" placeholder="Start no." value={f.start} onChange={s("start")} className={`${i} w-24`} />
      <input type="number" placeholder="Count" value={f.count} onChange={s("count")} className={`${i} w-20`} />
      <input placeholder="Dimensions 30x50" value={f.dimensions} onChange={s("dimensions")} className={`${i} w-32`} />
      <input type="number" placeholder="Area sq.ft" value={f.area_sqft} onChange={s("area_sqft")} className={`${i} w-28`} />
      <input type="number" placeholder="Price ₹" value={f.price} onChange={s("price")} className={`${i} w-28`} />
      <input placeholder="Facing" value={f.facing} onChange={s("facing")} className={`${i} w-24`} />
      <button className="btn-sm bg-gold text-deep">Create</button><span className="text-sm text-gray-600">{msg}</span>
    </form>
  );
}

export const CONFIGS = {
  properties: {
    title: "Properties", module: "properties", endpoint: "/admin/properties", searchParam: "search", media: true,
    columns: [{ label: "Title", render: title }, { label: "Category", render: (r) => r.category?.name_en }, { label: "Type", render: (r) => r.ownership_type }, { label: "Price", render: (r) => price(r.price) },
      { label: "Status", key: "availability" }, { label: "Published", key: "is_published" }, { label: "Featured", key: "is_featured" }],
    fields: [
      { name: "category_id", label: "Category", type: "select", required: true, optionsFrom: { endpoint: "/admin/categories", label: (r) => r.name_en } },
      { name: "ownership_type", label: "Ownership", type: "select", required: true, options: ownerOpts, default: "COMMISSION" },
      { name: "price", label: "Price (₹)", type: "number", required: true }, { name: "area_sqft", label: "Area (sq.ft)", type: "number" },
      { name: "dimensions", label: "Dimensions (e.g. 30x50 ft)" }, { name: "bedrooms", label: "Bedrooms", type: "number" },
      { name: "location", label: "Location", required: true }, { name: "district", label: "District" },
      { name: "latitude", label: "Latitude", type: "number" }, { name: "longitude", label: "Longitude", type: "number" },
      { name: "availability", label: "Availability", type: "select", required: true, options: availOpts, default: "AVAILABLE" },
      { name: "is_published", label: "Published", type: "checkbox" }, { name: "is_featured", label: "Featured", type: "checkbox" },
      { name: "feature_ids", label: "Amenities", type: "multiselect", optionsFrom: { endpoint: "/features", label: (r) => r.name_en }, initFrom: (r) => (r.features || []).map((f) => f.id) },
      { name: "owner_name", label: "Owner name (private)" }, { name: "owner_phone", label: "Owner phone (private)" },
      { name: "commission_percent", label: "Commission % (private)", type: "number" }, { name: "internal_notes", label: "Internal notes (private)", type: "textarea" },
    ],
    translations: { fields: [{ name: "title", label: "Title" }, { name: "description", label: "Description", type: "textarea", rows: 4 }] },
    rowActions: [
      act("Publish", (r, t) => patch(r, t, "is_published=true"), (r) => !r.is_published), act("Unpublish", (r, t) => patch(r, t, "is_published=false"), (r) => r.is_published),
      act("Feature", (r, t) => patch(r, t, `is_featured=${!r.is_featured}`)), act("Sold", (r, t) => patch(r, t, "availability=SOLD"), (r) => r.availability !== "SOLD"),
      act("Archive", (r, t) => patch(r, t, "is_archived=true&is_published=false")),
    ],
  },
  categories: {
    title: "Property Categories", module: "categories", endpoint: "/admin/categories", search: false,
    columns: [{ label: "Name", key: "name_en" }, { label: "Tamil", key: "name_ta" }, { label: "Slug", key: "slug" }, { label: "Order", key: "sort_order" }, { label: "Active", key: "is_active" }],
    fields: [{ name: "slug", label: "Slug", required: true }, { name: "name_en", label: "Name (English)", required: true }, { name: "name_ta", label: "Name (Tamil)" },
      { name: "image_url", label: "Image", type: "image", folder: "categories" }, { name: "sort_order", label: "Order", type: "number", default: 0 }, { name: "is_active", label: "Active", type: "checkbox", default: true }],
  },
  features: {
    title: "Property Amenities", module: "properties", endpoint: "/admin/property-features",
    columns: [{ label: "English", key: "name_en" }, { label: "Tamil", key: "name_ta" }],
    fields: [{ name: "name_en", label: "Name (English)", required: true }, { name: "name_ta", label: "Name (Tamil)" }],
  },
  landProjects: {
    title: "Land Projects", module: "land_projects", endpoint: "/admin/land-projects", searchParam: "q", media: true,
    columns: [{ label: "Name", render: projName }, { label: "Location", key: "location" }, { label: "Status", key: "status" }, { label: "Plots", render: (r) => r.plots?.length }, { label: "Published", key: "is_published" }],
    fields: [
      { name: "location", label: "Location", required: true }, { name: "status", label: "Status", type: "select", required: true, options: [["UPCOMING", "Upcoming"], ["ONGOING", "Ongoing"], ["COMPLETED", "Completed"]], default: "ONGOING" },
      { name: "cover_image_url", label: "Cover image", type: "image", folder: "projects" }, { name: "master_plan_url", label: "Master plan image", type: "image", folder: "masterplans" },
      { name: "approval_details", label: "Approval details (e.g. DTCP No.)" }, { name: "approval_verified", label: "Approval verified (shown publicly only when ticked)", type: "checkbox" },
      { name: "amenities", label: "Amenities (comma separated)", type: "csv", wide: true }, { name: "latitude", label: "Latitude", type: "number" }, { name: "longitude", label: "Longitude", type: "number" },
      { name: "is_published", label: "Published", type: "checkbox" }, { name: "is_featured", label: "Featured on homepage", type: "checkbox" },
    ],
    translations: { fields: [{ name: "name", label: "Project name" }, { name: "description", label: "Description", type: "textarea", rows: 4 }] },
  },
  plots: {
    title: "Plot Inventory", module: "plots", endpoint: "/admin/plots", Top: BulkPlots,
    filter: { name: "project_id", label: "Project", optionsFrom: { endpoint: "/admin/land-projects?size=200", label: projName } },
    columns: [{ label: "Plot", key: "plot_number" }, { label: "Dimensions", key: "dimensions" }, { label: "Area", key: "area_sqft" }, { label: "Facing", key: "facing" }, { label: "Price", render: (r) => (r.price ? price(r.price) : "—") }, { label: "Status", key: "status" }],
    fields: [
      { name: "project_id", label: "Project", type: "select", required: true, optionsFrom: { endpoint: "/admin/land-projects?size=200", label: projName } },
      { name: "plot_number", label: "Plot number", required: true }, { name: "dimensions", label: "Dimensions" }, { name: "area_sqft", label: "Area (sq.ft)", type: "number" },
      { name: "price", label: "Price (₹)", type: "number" }, { name: "facing", label: "Facing", type: "select", options: ["East", "West", "North", "South", "North-East", "North-West", "South-East", "South-West"].map((x) => [x, x]) },
      { name: "status", label: "Status", type: "select", required: true, options: availOpts, default: "AVAILABLE" },
    ],
  },
  customers: {
    title: "Customers", module: "customers", endpoint: "/admin/customers",
    columns: [{ label: "Name", key: "name" }, { label: "Phone", key: "phone" }, { label: "Email", key: "email" }, { label: "Since", render: (r) => fmtDate(r.created_at) }],
    fields: [{ name: "name", label: "Name", required: true }, { name: "phone", label: "Phone", required: true }, { name: "email", label: "Email" }, { name: "notes", label: "Notes", type: "textarea" }],
  },
  siteVisits: {
    title: "Site Visits", module: "site_visits", endpoint: "/admin/site-visits", search: false,
    columns: [{ label: "When", render: (r) => fmtDate(r.scheduled_at) }, { label: "Customer #", key: "customer_id" }, { label: "Property #", key: "property_id" }, { label: "Project #", key: "project_id" }, { label: "Status", key: "status" }],
    fields: [
      { name: "customer_id", label: "Customer", type: "select", required: true, optionsFrom: { endpoint: "/admin/customers?size=500", label: custLabel } },
      { name: "property_id", label: "Property", type: "select", optionsFrom: { endpoint: "/admin/properties?size=100", label: title } },
      { name: "project_id", label: "Land project", type: "select", optionsFrom: { endpoint: "/admin/land-projects?size=200", label: projName } },
      { name: "scheduled_at", label: "Date & time", type: "datetime", required: true },
      { name: "status", label: "Status", type: "select", required: true, options: [["SCHEDULED", "Scheduled"], ["COMPLETED", "Completed"], ["CANCELLED", "Cancelled"]], default: "SCHEDULED" },
      { name: "notes", label: "Notes", type: "textarea" },
    ],
  },
  bookings: {
    title: "Bookings", module: "bookings", endpoint: "/admin/bookings", search: false,
    columns: [{ label: "#", key: "id" }, { label: "Customer #", key: "customer_id" }, { label: "Property #", key: "property_id" }, { label: "Plot #", key: "plot_id" }, { label: "Total", render: (r) => price(r.total_amount) }, { label: "Paid (verified)", render: (r) => price((r.payments || []).filter((p) => p.status === "VERIFIED").reduce((a, p) => a + Number(p.amount), 0)) }, { label: "Status", key: "status" }],
    fields: [
      { name: "customer_id", label: "Customer", type: "select", required: true, optionsFrom: { endpoint: "/admin/customers?size=500", label: custLabel } },
      { name: "property_id", label: "Property", type: "select", optionsFrom: { endpoint: "/admin/properties?size=100", label: title } },
      { name: "plot_id", label: "Plot", type: "select", optionsFrom: { endpoint: "/admin/plots?size=500", label: (r) => `Plot ${r.plot_number} (project ${r.project_id})` } },
      { name: "total_amount", label: "Total amount (₹)", type: "number", required: true },
      { name: "status", label: "Status", type: "select", required: true, options: [["PENDING", "Pending"], ["CONFIRMED", "Confirmed"], ["CANCELLED", "Cancelled"]], default: "PENDING" },
    ],
    rowActions: [
      act("Confirm", (r, t) => api(`/admin/bookings/${r.id}/status`, { method: "POST", token: t, body: { status: "CONFIRMED" } }), (r) => r.status !== "CONFIRMED"),
      act("Cancel", (r, t) => api(`/admin/bookings/${r.id}/status`, { method: "POST", token: t, body: { status: "CANCELLED" } }), (r) => r.status !== "CANCELLED"),
    ],
  },
  payments: {
    title: "Payment Verification", module: "payments", endpoint: "/admin/payments", search: false,
    columns: [{ label: "#", key: "id" }, { label: "Booking #", key: "booking_id" }, { label: "Amount", render: (r) => price(r.amount) }, { label: "Reference", key: "reference" },
      { label: "Proof", render: (r) => (r.proof_url ? <a href={r.proof_url} target="_blank" rel="noreferrer" className="text-forest underline">View</a> : "—") }, { label: "Status", key: "status" }],
    fields: [
      { name: "booking_id", label: "Booking", type: "select", required: true, optionsFrom: { endpoint: "/admin/bookings?size=200", label: (r) => `Booking #${r.id} – ${price(r.total_amount)}` } },
      { name: "amount", label: "Amount (₹)", type: "number", required: true }, { name: "reference", label: "Reference / UTR" },
      { name: "proof_url", label: "Payment proof", type: "image", folder: "payments" },
      { name: "status", label: "Status", type: "select", required: true, options: [["PENDING", "Pending"], ["VERIFIED", "Verified"], ["REJECTED", "Rejected"]], default: "PENDING" },
    ],
    rowActions: [
      act("Verify", (r, t) => api(`/admin/payments/${r.id}/verify`, { method: "POST", token: t, body: { status: "VERIFIED" } }), (r) => r.status !== "VERIFIED"),
      act("Reject", (r, t) => api(`/admin/payments/${r.id}/verify`, { method: "POST", token: t, body: { status: "REJECTED" } }), (r) => r.status !== "REJECTED"),
    ],
  },
  gallery: {
    title: "Gallery", module: "gallery", endpoint: "/admin/gallery", search: false,
    columns: [{ label: "Preview", render: (r) => (r.media_type === "video" ? "🎬 video" : <img src={r.url} alt="" className="h-10 w-14 rounded object-cover" />) }, { label: "Caption", key: "caption" }, { label: "Order", key: "sort_order" }, { label: "Active", key: "is_active" }],
    fields: [{ name: "url", label: "Image / video", type: "image", accept: "image/*,video/*", folder: "gallery", required: true, onUploaded: null },
      { name: "media_type", label: "Type", type: "select", options: [["image", "Image"], ["video", "Video"]], default: "image" },
      { name: "caption", label: "Caption" }, { name: "sort_order", label: "Order", type: "number", default: 0 }, { name: "is_active", label: "Active", type: "checkbox", default: true }],
    beforeSave: (p) => ({ ...p, media_type: p.media_type || (/\.(mp4|webm)(\?|$)/.test(p.url || "") ? "video" : "image") }),
  },
  reels: {
    title: "Instagram Reels Manager", module: "reels", endpoint: "/admin/reels", search: false,
    columns: [{ label: "Thumb", render: (r) => (r.thumbnail_url ? <img src={r.thumbnail_url} alt="" className="h-12 w-8 rounded object-cover" /> : "—") }, { label: "Title", key: "title" },
      { label: "Reel", render: (r) => <a className="text-forest underline" href={r.reel_url} target="_blank" rel="noreferrer">Open</a> }, { label: "Order", key: "sort_order" }, { label: "Active", key: "is_active" }, { label: "Home", key: "show_on_home" }],
    fields: [{ name: "title", label: "Title", required: true }, { name: "reel_url", label: "Instagram Reel URL", required: true, placeholder: "https://www.instagram.com/reel/…" },
      { name: "thumbnail_url", label: "Thumbnail (upload or URL)", type: "image", folder: "reels" }, { name: "sort_order", label: "Display order", type: "number", default: 0 },
      { name: "is_active", label: "Enabled", type: "checkbox", default: true }, { name: "show_on_home", label: "Show on homepage", type: "checkbox", default: true }],
  },
  testimonials: {
    title: "Testimonials", module: "testimonials", endpoint: "/admin/testimonials", search: false,
    columns: [{ label: "Customer", key: "customer_name" }, { label: "Quote", key: "quote_en" }, { label: "Sample", key: "is_sample" }, { label: "Active", key: "is_active" }],
    fields: [{ name: "customer_name", label: "Customer name", required: true }, { name: "quote_en", label: "Quote (English)", type: "textarea", required: true }, { name: "quote_ta", label: "Quote (Tamil)", type: "textarea" },
      { name: "photo_url", label: "Photo", type: "image", folder: "testimonials" }, { name: "is_sample", label: "Sample content (untick only for real, verified testimonials)", type: "checkbox", default: true },
      { name: "is_active", label: "Active", type: "checkbox", default: true }, { name: "sort_order", label: "Order", type: "number", default: 0 }],
  },
  services: {
    title: "Services", module: "services", endpoint: "/admin/services", search: false,
    columns: [{ label: "Title", render: title }, { label: "Icon", key: "icon" }, { label: "Order", key: "sort_order" }, { label: "Active", key: "is_active" }],
    fields: [{ name: "icon", label: "Icon", type: "select", options: ["Home", "Tag", "Map", "Handshake", "Car"].map((x) => [x, x]) }, { name: "sort_order", label: "Order", type: "number", default: 0 }, { name: "is_active", label: "Active", type: "checkbox", default: true }],
    translations: { fields: [{ name: "title", label: "Title" }, { name: "description", label: "Description", type: "textarea" }] },
  },
  blogs: {
    title: "Blog Posts", module: "blogs", endpoint: "/admin/blogs", search: false,
    columns: [{ label: "Title", render: title }, { label: "Author", key: "author" }, { label: "Published", key: "is_published" }, { label: "Date", render: (r) => fmtDate(r.published_at) }],
    fields: [{ name: "category_id", label: "Category", type: "select", optionsFrom: { endpoint: "/admin/blog-categories", label: (r) => r.name_en } }, { name: "author", label: "Author" },
      { name: "cover_url", label: "Cover image", type: "image", folder: "blog" }, { name: "is_published", label: "Published", type: "checkbox" }],
    translations: { fields: [{ name: "title", label: "Title" }, { name: "excerpt", label: "Excerpt" }, { name: "content", label: "Content (blank line = new paragraph)", type: "textarea", rows: 8 }] },
    beforeSave: (p) => ({ ...p, published_at: p.is_published ? new Date().toISOString().slice(0, 19) : null }),
  },
  blogCategories: {
    title: "Blog Categories", module: "blogs", endpoint: "/admin/blog-categories", search: false,
    columns: [{ label: "English", key: "name_en" }, { label: "Tamil", key: "name_ta" }, { label: "Slug", key: "slug" }],
    fields: [{ name: "slug", label: "Slug", required: true }, { name: "name_en", label: "Name (English)", required: true }, { name: "name_ta", label: "Name (Tamil)" }],
  },
  pages: {
    title: "Pages", module: "pages", endpoint: "/admin/pages", search: false,
    columns: [{ label: "Slug", key: "slug" }, { label: "Title", render: title }, { label: "Published", key: "is_published" }],
    fields: [{ name: "slug", label: "Slug (about, privacy-policy, terms-and-conditions)", required: true }, { name: "is_published", label: "Published", type: "checkbox", default: true }],
    translations: { fields: [{ name: "title", label: "Title" }, { name: "content", label: "Content (blank line = new paragraph)", type: "textarea", rows: 10 }] },
  },
  seo: {
    title: "SEO Management", module: "seo", endpoint: "/admin/seo", searchParam: "q",
    columns: [{ label: "Path", key: "path" }, { label: "Title (EN)", key: "title_en" }, { label: "Description (EN)", key: "description_en" }],
    fields: [{ name: "path", label: "URL path (e.g. / or /properties)", required: true }, { name: "title_en", label: "Title (English)" }, { name: "title_ta", label: "Title (Tamil)" },
      { name: "description_en", label: "Description (English)", type: "textarea" }, { name: "description_ta", label: "Description (Tamil)", type: "textarea" }, { name: "og_image", label: "Social share image", type: "image", folder: "seo" }],
  },
  users: {
    title: "Admin Users", module: "users", endpoint: "/admin/users", search: false,
    columns: [{ label: "Name", key: "name" }, { label: "Email", key: "email" }, { label: "Role", key: "role" }, { label: "Active", key: "is_active" }, { label: "Last login", render: (r) => fmtDate(r.last_login_at) }],
    fields: [{ name: "name", label: "Name", required: true }, { name: "email", label: "Email", required: true }, { name: "password", label: "Password (min 8; leave blank to keep)", type: "password" },
      { name: "role_id", label: "Role", type: "select", required: true, optionsFrom: { endpoint: "/admin/roles", label: (r) => r.name } }, { name: "is_active", label: "Active", type: "checkbox", default: true }],
  },
};
