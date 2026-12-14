import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import { Suspense, lazy, useEffect, useState } from 'react';
import { Wrench } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import { getPublicSettings, trackPageView } from './lib/api';
import { ScrollToTop } from './components/ScrollToTop';
import { PopupRenderer } from './components/PopupRenderer';
import { CookieConsent } from './components/CookieConsent';
import { ProtectedRoute } from './components/admin/ProtectedRoute';
import { ErrorBoundary } from './components/ErrorBoundary';

// Public pages — code-split per route
const Login = lazy(() => import('./pages/auth/Login').then(m => ({ default: m.Login })));
const Register = lazy(() => import('./pages/auth/Register').then(m => ({ default: m.Register })));
const Profile = lazy(() => import('./pages/auth/Profile').then(m => ({ default: m.Profile })));
const GoogleDashboard = lazy(() => import('./pages/auth/GoogleDashboard').then(m => ({ default: m.GoogleDashboard })));
const Home = lazy(() => import('./pages/Home').then(m => ({ default: m.Home })));
const About = lazy(() => import('./pages/About').then(m => ({ default: m.About })));
const Features = lazy(() => import('./pages/Features').then(m => ({ default: m.Features })));
const Pricing = lazy(() => import('./pages/Pricing').then(m => ({ default: m.Pricing })));
const Contact = lazy(() => import('./pages/Contact').then(m => ({ default: m.Contact })));
const Blog = lazy(() => import('./pages/Blog').then(m => ({ default: m.Blog })));
const BlogPost = lazy(() => import('./pages/BlogPost').then(m => ({ default: m.BlogPost })));
const Guides = lazy(() => import('./pages/Guides').then(m => ({ default: m.Guides })));
const PreviewBlogPost = lazy(() => import('./pages/PreviewBlogPost').then(m => ({ default: m.PreviewBlogPost })));
const FAQ = lazy(() => import('./pages/FAQ').then(m => ({ default: m.FAQ })));
const ProductTour = lazy(() => import('./pages/ProductTour').then(m => ({ default: m.ProductTour })));
const Integrations = lazy(() => import('./pages/Integrations').then(m => ({ default: m.Integrations })));
const HowItWorks = lazy(() => import('./pages/HowItWorks').then(m => ({ default: m.HowItWorks })));
const Compare = lazy(() => import('./pages/Compare').then(m => ({ default: m.Compare })));
const CompareVs = lazy(() => import('./pages/CompareVs').then(m => ({ default: m.CompareVs })));
const Audit = lazy(() => import('./pages/Audit').then(m => ({ default: m.Audit })));
const AuditPreview = lazy(() => import('./pages/AuditPreview'));
const SitemapChecker = lazy(() => import('./pages/SitemapChecker').then(m => ({ default: m.SitemapChecker })));
const Changelog = lazy(() => import('./pages/Changelog').then(m => ({ default: m.Changelog })));
const Privacy = lazy(() => import('./pages/Privacy').then(m => ({ default: m.Privacy })));
const CookiePolicy = lazy(() => import('./pages/CookiePolicy').then(m => ({ default: m.CookiePolicy })));
const Terms = lazy(() => import('./pages/Terms').then(m => ({ default: m.Terms })));
const ChatWidget = lazy(() => import('./components/ChatWidget').then(m => ({ default: m.ChatWidget })));

// Admin pages — code-split per route
const AdminLogin = lazy(() => import('./pages/admin/Login').then(m => ({ default: m.AdminLogin })));
const AdminLayout = lazy(() => import('./components/admin/AdminLayout').then(m => ({ default: m.AdminLayout })));
const Dashboard = lazy(() => import('./pages/admin/Dashboard').then(m => ({ default: m.Dashboard })));
const NavbarEditor = lazy(() => import('./pages/admin/NavbarEditor').then(m => ({ default: m.NavbarEditor })));
const FooterEditor = lazy(() => import('./pages/admin/FooterEditor').then(m => ({ default: m.FooterEditor })));
const BlogManager = lazy(() => import('./pages/admin/BlogManager').then(m => ({ default: m.BlogManager })));
const BlogPostEditor = lazy(() => import('./pages/admin/BlogPostEditor').then(m => ({ default: m.BlogPostEditor })));
const PricingEditor = lazy(() => import('./pages/admin/PricingEditor').then(m => ({ default: m.PricingEditor })));
const TestimonialsManager = lazy(() => import('./pages/admin/TestimonialsManager').then(m => ({ default: m.TestimonialsManager })));
const FAQManager = lazy(() => import('./pages/admin/FAQManager').then(m => ({ default: m.FAQManager })));
const MediaLibrary = lazy(() => import('./pages/admin/MediaLibrary').then(m => ({ default: m.MediaLibrary })));
const Settings = lazy(() => import('./pages/admin/Settings').then(m => ({ default: m.Settings })));
const Users = lazy(() => import('./pages/admin/Users').then(m => ({ default: m.Users })));
const AboutEditor = lazy(() => import('./pages/admin/AboutEditor').then(m => ({ default: m.AboutEditor })));
const IntegrationsEditor = lazy(() => import('./pages/admin/IntegrationsEditor').then(m => ({ default: m.IntegrationsEditor })));
const FeaturesEditor = lazy(() => import('./pages/admin/FeaturesEditor').then(m => ({ default: m.FeaturesEditor })));
const CompareEditor = lazy(() => import('./pages/admin/CompareEditor').then(m => ({ default: m.CompareEditor })));
const HomeEditor = lazy(() => import('./pages/admin/HomeEditor').then(m => ({ default: m.HomeEditor })));
const ContactInbox = lazy(() => import('./pages/admin/ContactInbox').then(m => ({ default: m.ContactInbox })));
const SubscribersManager = lazy(() => import('./pages/admin/SubscribersManager').then(m => ({ default: m.SubscribersManager })));
const PopupManager = lazy(() => import('./pages/admin/PopupManager').then(m => ({ default: m.PopupManager })));
const ChangelogManager = lazy(() => import('./pages/admin/ChangelogManager').then(m => ({ default: m.ChangelogManager })));
const SEOManager = lazy(() => import('./pages/admin/SEOManager').then(m => ({ default: m.SEOManager })));
const AuditLogPage = lazy(() => import('./pages/admin/AuditLogPage').then(m => ({ default: m.AuditLogPage })));
const ConsentLogPage = lazy(() => import('./pages/admin/ConsentLogPage').then(m => ({ default: m.ConsentLogPage })));
const APIKeysManager = lazy(() => import('./pages/admin/APIKeysManager').then(m => ({ default: m.APIKeysManager })));
const ChatbotTrainer = lazy(() => import('./pages/admin/ChatbotTrainer').then(m => ({ default: m.ChatbotTrainer })));

// Chat loads only when the browser is idle (or on first interaction) —
// its markdown parser (~167KB) must not compete with first paint.
function DeferredChatWidget() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      setReady(true);
    };
    const t = setTimeout(go, 8000);
    let idleId = 0;
    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(go, { timeout: 9000 });
    }
    window.addEventListener('pointerdown', go, { once: true, passive: true });
    window.addEventListener('scroll', go, { once: true, passive: true });
    window.addEventListener('keydown', go, { once: true, passive: true });
    return () => {
      clearTimeout(t);
      if (idleId && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId);
      window.removeEventListener('pointerdown', go);
      window.removeEventListener('scroll', go);
      window.removeEventListener('keydown', go);
    };
  }, []);
  if (!ready) return null;
  return (
    <Suspense fallback={null}>
      <ChatWidget />
    </Suspense>
  );
}

function PageLoader() {
  return (
    <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', color: 'var(--text)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 700, letterSpacing: '-0.01em' }}>
        <span className="w-4 h-4 rounded-full border-2 border-current animate-spin" style={{ borderTopColor: 'transparent', opacity: 0.6 }} />
        Loading…
      </div>
    </div>
  );
}

function MaintenancePage() {
  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', color: 'var(--text)', textAlign: 'center', padding: '40px 20px' }}>
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 icon-badge-s icon-accent-s">
        <Wrench className="w-8 h-8" aria-hidden="true" />
      </div>
      <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 12, letterSpacing: '-0.03em' }}>Under Maintenance</h1>
      <p style={{ fontSize: 16, color: 'var(--text-soft)', maxWidth: 400 }}>We're making some improvements. Please check back shortly.</p>
    </main>
  );
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" state={{ from: '/profile' }} replace />;
  return <>{children}</>;
}

function AnalyticsTracker() {
  const location = useLocation();
  useEffect(() => {
    if (location.pathname.startsWith('/sp-super-admin')) return;
    trackPageView(location.pathname, document.referrer);
  }, [location.pathname]);
  return null;
}

function LegacyBlogRedirect() {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={slug ? `/${slug}` : '/blog'} replace />;
}

function PublicShell() {
  const [maintenance, setMaintenance] = useState(false);

  useEffect(() => {
    getPublicSettings().then(r => setMaintenance(r.data.maintenanceMode)).catch(() => setMaintenance(false));
  }, []);

  if (maintenance) return <MaintenancePage />;

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
      <a href="#main-content" className="skip-link-s">Skip to main content</a>
      <Navbar />
      <PopupRenderer />
      <main id="main-content" tabIndex={-1} style={{ outline: 'none' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/features" element={<Features />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/category/:category" element={<Blog />} />
          <Route path="/blog/preview/:token" element={<PreviewBlogPost />} />
          <Route path="/guides" element={<Guides />} />
          <Route path="/guides/:slug" element={<Guides />} />
          <Route path="/blog/:slug" element={<LegacyBlogRedirect />} />
          <Route path="/author/:author" element={<Blog />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/product-tour" element={<ProductTour />} />
          <Route path="/integrations" element={<Integrations />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/compare/:slug" element={<CompareVs />} />
          <Route path="/audit" element={<Audit />} />
          <Route path="/audit/:id" element={<Audit />} />
          <Route path="/sitemap-checker" element={<SitemapChecker />} />
          <Route path="/sitemap-checker/:id" element={<SitemapChecker />} />
          <Route path="/changelog" element={<Changelog />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/cookie-policy" element={<CookiePolicy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
          <Route path="/dashboard" element={<RequireAuth><GoogleDashboard /></RequireAuth>} />
          <Route path="/:slug" element={<BlogPost />} />
        </Routes>
      </main>
      <Footer />
      <DeferredChatWidget />
      <CookieConsent />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <AnalyticsTracker />
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <Routes>
            {/* Admin routes — no Navbar/Footer */}
            <Route path="/sp-super-admin/login" element={<AdminLogin />} />
            <Route
              path="/sp-super-admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="home-editor" element={<HomeEditor />} />
              <Route path="about" element={<AboutEditor />} />
              <Route path="integrations-editor" element={<IntegrationsEditor />} />
              <Route path="features-editor" element={<FeaturesEditor />} />
              <Route path="compare-editor" element={<CompareEditor />} />
              <Route path="navbar" element={<NavbarEditor />} />
              <Route path="footer" element={<FooterEditor />} />
              <Route path="blog" element={<BlogManager />} />
              <Route path="blog/:id" element={<BlogPostEditor />} />
              <Route path="pricing" element={<PricingEditor />} />
              <Route path="testimonials" element={<TestimonialsManager />} />
              <Route path="faq" element={<FAQManager />} />
              <Route path="chatbot" element={<ChatbotTrainer />} />
              <Route path="media" element={<MediaLibrary />} />
              <Route path="users" element={<Users />} />
              <Route path="settings" element={<Settings />} />
              <Route path="contact" element={<ContactInbox />} />
              <Route path="subscribers" element={<SubscribersManager />} />
              <Route path="popups" element={<PopupManager />} />
              <Route path="changelog" element={<ChangelogManager />} />
              <Route path="seo" element={<SEOManager />} />
              <Route path="audit" element={<AuditLogPage />} />
              <Route path="consent-log" element={<ConsentLogPage />} />
              <Route path="api-keys" element={<APIKeysManager />} />
            </Route>

            {/* Site Audit redesign — standalone report host with its own
                topbar/footer, mounted outside the public shell. The live
                `/audit` page embeds the same report below its form; this route
                stays for side-by-side review. */}
            <Route path="/audit-preview" element={<AuditPreview />} />
            <Route path="/audit-preview/:id" element={<AuditPreview />} />

            {/* Public routes — maintenance mode aware */}
            <Route path="*" element={<PublicShell />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </Router>
    </AuthProvider>
  );
}

export default App;