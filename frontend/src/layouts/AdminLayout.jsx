import { useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation } from "react-router-dom";
import { Bell, BookOpen, Building2, CalendarCheck, ClipboardList, CreditCard, FileText, Film, Globe, Handshake, Image, KeyRound, LayoutDashboard, LogOut, Map, Menu, MessageSquare, PhoneCall, Search, Settings, ShieldCheck, Star, Tags, UserCog, Users, Wallet, BarChart3, History, Layers, Briefcase, X } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useFetch } from "../hooks/useFetch";
import logo from "../assets/aadesh-logo.png";

export const MENU = [
  ["Dashboard", "/admin", LayoutDashboard, null], ["Properties", "/admin/properties", Building2, "properties"], ["Categories", "/admin/categories", Tags, "categories"],
  ["Amenities", "/admin/amenities", Layers, "properties"], ["Land Projects", "/admin/land-projects", Map, "land_projects"], ["Plot Inventory", "/admin/plots", ClipboardList, "plots"],
  ["Customers", "/admin/customers", Users, "customers"], ["Enquiries", "/admin/enquiries", MessageSquare, "enquiries"], ["Follow-ups", "/admin/follow-ups", PhoneCall, "enquiries"],
  ["Site Visits", "/admin/site-visits", CalendarCheck, "site_visits"], ["Bookings", "/admin/bookings", Briefcase, "bookings"], ["Payment Verification", "/admin/payments", CreditCard, "payments"],
  ["Sales Team", "/admin/sales-team", Handshake, "sales"], ["Gallery", "/admin/gallery", Image, "gallery"], ["Instagram Reels", "/admin/reels", Film, "reels"],
  ["Testimonials", "/admin/testimonials", Star, "testimonials"], ["Services", "/admin/services", Wallet, "services"], ["Blog", "/admin/blogs", BookOpen, "blogs"],
  ["Blog Categories", "/admin/blog-categories", Tags, "blogs"], ["Pages", "/admin/pages", FileText, "pages"], ["SEO", "/admin/seo", Search, "seo"],
  ["Reports & Analytics", "/admin/reports", BarChart3, "reports"], ["Notifications", "/admin/notifications", Bell, "notifications"], ["Activity Logs", "/admin/activity-logs", History, "activity_logs"],
  ["Admin Users", "/admin/users", UserCog, "users"], ["Roles & Permissions", "/admin/roles", ShieldCheck, "roles"], ["Website Settings", "/admin/settings", Settings, "settings"],
];

export default function AdminLayout() {
  const { token, user, ready, logout, can } = useAuth();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const notif = useFetch(token && user ? "/admin/notifications?unread=true" : null, { token });
  if (!ready) return <div className="p-10">Loading…</div>;
  if (!token || !user) return <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />;
  const items = MENU.filter(([, , , m]) => !m || can(`${m}.read`));
  const link = ({ isActive }) => `flex items-center gap-3 rounded px-3 py-2 text-sm transition ${isActive ? "bg-gold text-deep" : "text-white/80 hover:bg-white/10"}`;
  const Side = (
    <nav className="flex h-full flex-col bg-deep p-4">
      <Link to="/admin" className="mb-5 block"><img src={logo} alt="AADESH" className="h-12" /></Link>
      <div className="flex-1 space-y-1 overflow-y-auto pr-1">{items.map(([l, to, I]) => <NavLink key={to} to={to} end={to === "/admin"} onClick={() => setOpen(false)} className={link}><I size={16} />{l}</NavLink>)}</div>
    </nav>
  );
  return (
    <div className="min-h-screen bg-gray-100 lg:flex">
      <aside className="hidden w-64 shrink-0 lg:block"><div className="fixed inset-y-0 w-64">{Side}</div></aside>
      {open && <div className="fixed inset-0 z-50 flex"><div className="w-64">{Side}</div><div className="flex-1 bg-black/50" onClick={() => setOpen(false)} /></div>}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-white px-4 py-3">
          <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
          <span className="hidden text-sm text-gray-500 lg:block">Signed in as <b>{user.name}</b> ({user.role})</span>
          <div className="flex items-center gap-4">
            <Link to="/" target="_blank" className="flex items-center gap-1 text-sm text-forest"><Globe size={15} />View site</Link>
            <Link to="/admin/notifications" className="relative" aria-label="Notifications"><Bell size={18} />{notif.data?.unread > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-red-600 px-1.5 text-[10px] text-white">{notif.data.unread}</span>}</Link>
            <button onClick={logout} className="flex items-center gap-1 text-sm text-red-600"><LogOut size={15} />Logout</button>
          </div>
        </header>
        <main className="p-4 md:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
