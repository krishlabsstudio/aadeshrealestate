const BASE = import.meta.env.VITE_API_URL ||
  (window.location.hostname === "localhost"
    ? "http://localhost:8000/api/v1"
    : "https://aadeshrealestate.onrender.com/api/v1");

export const UNAUTH_EVENT = "admin:unauthorized";

export async function api(path, { method = "GET", body, token, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";
  let res;
  try {
    res = await fetch(`${BASE}${path}`, { method, headers, body: form || (body ? JSON.stringify(body) : undefined) });
  } catch {
    throw new Error("Cannot reach the server. Please check that the backend is running.");
  }
  if (!res.ok) {
    // An authenticated request was rejected: the stored session is expired/invalid.
    if (res.status === 401 && token && typeof window !== "undefined") window.dispatchEvent(new Event(UNAUTH_EVENT));
    const err = await res.json().catch(() => ({}));
    const d = err.detail;
    const e = new Error(Array.isArray(d) ? d.map((x) => `${(x.loc || []).slice(1).join(".")}: ${x.msg}`).join("; ") : d || res.statusText);
    e.status = res.status;
    throw e;
  }
  return res.status === 204 ? null : res.json();
}
export const getSettings = () => api("/settings");
export const sendEnquiry = (data) => api("/enquiries", { method: "POST", body: data });
export const uploadFile = (file, token, folder = "misc") => {
  const form = new FormData();
  form.append("file", file);
  return api(`/admin/uploads?folder=${folder}`, { method: "POST", token, form });
};
