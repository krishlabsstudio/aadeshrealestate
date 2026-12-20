import { Navigate, Route, Routes } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout";
import AdminLayout from "../layouts/AdminLayout";
import { AuthProvider } from "../contexts/AuthContext";
import Home from "../pages/public/Home";
import About from "../pages/public/About";
import Properties from "../pages/public/Properties";
import PropertyDetail from "../pages/public/PropertyDetail";
import LandProjects from "../pages/public/LandProjects";
import LandProjectDetail from "../pages/public/LandProjectDetail";
import Services from "../pages/public/Services";
import Gallery from "../pages/public/Gallery";
import Instagram from "../pages/public/Instagram";
import Testimonials from "../pages/public/Testimonials";
import { Blog, BlogDetail } from "../pages/public/Blog";
import Contact from "../pages/public/Contact";
import StaticPage from "../pages/public/StaticPage";
import { PageHeader } from "../components/ui";
import Login from "../pages/admin/Login";
import Dashboard from "../pages/admin/Dashboard";
import CrudPage from "../pages/admin/CrudPage";
import Enquiries from "../pages/admin/Enquiries";
import { ActivityLogs, FollowUps, Notifications, Reports, Roles, SalesTeam, WebsiteSettings } from "../pages/admin/Misc";
import { CONFIGS } from "../pages/admin/configs";

const NotFound = () => <PageHeader title="404 – Page not found" />;
const crud = (path, key) => <Route key={path} path={path} element={<CrudPage key={key} cfg={CONFIGS[key]} />} />;

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/properties" element={<Properties />} />
          <Route path="/properties/:slug" element={<PropertyDetail />} />
          <Route path="/land-projects" element={<LandProjects />} />
          <Route path="/land-projects/:slug" element={<LandProjectDetail />} />
          <Route path="/services" element={<Services />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/instagram" element={<Instagram />} />
          <Route path="/testimonials" element={<Testimonials />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogDetail />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<StaticPage slug="privacy-policy" />} />
          <Route path="/terms-and-conditions" element={<StaticPage slug="terms-and-conditions" />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          {crud("properties", "properties")}{crud("categories", "categories")}{crud("amenities", "features")}
          {crud("land-projects", "landProjects")}{crud("plots", "plots")}{crud("customers", "customers")}
          <Route path="enquiries" element={<Enquiries />} /><Route path="follow-ups" element={<FollowUps />} />
          {crud("site-visits", "siteVisits")}{crud("bookings", "bookings")}{crud("payments", "payments")}
          <Route path="sales-team" element={<SalesTeam />} />
          {crud("gallery", "gallery")}{crud("reels", "reels")}{crud("testimonials", "testimonials")}{crud("services", "services")}
          {crud("blogs", "blogs")}{crud("blog-categories", "blogCategories")}{crud("pages", "pages")}{crud("seo", "seo")}
          <Route path="reports" element={<Reports />} /><Route path="notifications" element={<Notifications />} />
          <Route path="activity-logs" element={<ActivityLogs />} />
          {crud("users", "users")}
          <Route path="roles" element={<Roles />} /><Route path="settings" element={<WebsiteSettings />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
