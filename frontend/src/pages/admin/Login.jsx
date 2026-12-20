import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../../contexts/AuthContext";
import logo from "../../assets/aadesh-logo.png";

export default function Login() {
  const { login, token, user } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const dest = loc.state?.from?.startsWith("/admin") ? loc.state.from : "/admin";
  const [f, setF] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  if (token && user) return <Navigate to={dest} replace />;
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr("");
    try { await login(f.email, f.password); nav(dest, { replace: true }); } catch (er) { setErr(er.message); }
    setBusy(false);
  };
  const i = "w-full rounded border border-white/20 bg-white px-3 py-2.5 text-sm text-charcoal outline-none focus:ring-2 focus:ring-gold";
  return (
    <div className="flex min-h-screen items-center justify-center bg-deep p-5">
      <motion.form onSubmit={submit} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-sm space-y-4 rounded-2xl border border-gold/30 bg-forest/40 p-8">
        <img src={logo} alt="AADESH" className="mx-auto h-16" />
        <h1 className="text-center font-serif text-2xl text-gold">Admin Login</h1>
        <input type="email" required placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={i} />
        <input type="password" required placeholder="Password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} className={i} />
        {err && <p className="text-sm text-red-300">{err}</p>}
        <button disabled={busy} className="btn-gold w-full justify-center">{busy ? "Signing in…" : "Sign in"}</button>
      </motion.form>
    </div>
  );
}
