import React, { useEffect, useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { useAdminStore } from '@/lib/admin-store';
import { useTranslation } from '@/hooks/useTranslation';
import { fetchExchangeRate } from '@/lib/currency-rates';
import Navbar from '@/components/Navbar';
import BottomNav from '@/components/BottomNav';
import HomePage from '@/pages/HomePage';
import ShopPage from '@/pages/ShopPage';
import ArtworkDetailPage from '@/pages/ArtworkDetailPage';
import ArtistsPage from '@/pages/ArtistsPage';
import ArtistDetailPage from '@/pages/ArtistDetailPage';
import ExhibitionsPage from '@/pages/ExhibitionsPage';
import ExhibitionDetailPage from '@/pages/ExhibitionDetailPage';
import ArtFairsPage from '@/pages/ArtFairsPage';
import ArtFairDetailPage from '@/pages/ArtFairDetailPage';
import TeamPage from '@/pages/TeamPage';
import CheckoutPage from '@/pages/CheckoutPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import ProfilePage from '@/pages/ProfilePage';
import ContactPage from '@/pages/ContactPage';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/ResetPasswordPage';
import DropshopPage from '@/pages/DropshopPage';
import DropshopDetailPage from '@/pages/DropshopDetailPage';
import NewsPage from '@/pages/NewsPage';
import CookiePolicyPage from '@/pages/CookiePolicyPage';
import PrivacyPolicyPage from '@/pages/PrivacyPolicyPage';
import CartDrawer from '@/components/CartDrawer';
import SocialSidebar from '@/components/SocialSidebar';
import Newsletter from '@/components/Newsletter';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminLayout from '@/pages/admin/AdminLayout';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminArtworksPage from '@/pages/admin/AdminArtworksPage';
import AdminArtworkEditorPage from '@/pages/admin/AdminArtworkEditorPage';
import AdminCategoriesPage from '@/pages/admin/AdminCategoriesPage';
import AdminArtistsPage from '@/pages/admin/AdminArtistsPage';
import AdminArtistEditorPage from '@/pages/admin/AdminArtistEditorPage';
import AdminExhibitionsPage from '@/pages/admin/AdminExhibitionsPage';
import AdminExhibitionEditorPage from '@/pages/admin/AdminExhibitionEditorPage';
import AdminArtFairsPage from '@/pages/admin/AdminArtFairsPage';
import AdminArtFairEditorPage from '@/pages/admin/AdminArtFairEditorPage';
import AdminDropshopPage from '@/pages/admin/AdminDropshopPage';
import AdminDropshopEditorPage from '@/pages/admin/AdminDropshopEditorPage';
import AdminTeamPage from '@/pages/admin/AdminTeamPage';
import AdminTeamEditorPage from '@/pages/admin/AdminTeamEditorPage';
import AdminOrdersPage from '@/pages/admin/AdminOrdersPage';
import AdminOrderDetailPage from '@/pages/admin/AdminOrderDetailPage';
import AdminReviewsPage from '@/pages/admin/AdminReviewsPage';
import AdminInboxPage from '@/pages/admin/AdminInboxPage';
import AdminSubscribersPage from '@/pages/admin/AdminSubscribersPage';
import AdminNewsPage from '@/pages/admin/AdminNewsPage';
import AdminNewsEditorPage from '@/pages/admin/AdminNewsEditorPage';
import AdminUsersPage from '@/pages/admin/AdminUsersPage';
import AdminSettingsPage from '@/pages/admin/AdminSettingsPage';
import AdminFAQPage from '@/pages/admin/AdminFAQPage';
import FAQPage from '@/pages/FAQPage';

const App: React.FC = () => {
  const isDarkMode = useAppStore((s) => s.isDarkMode);
  const language = useAppStore((s) => s.language);
  const initialized = useAdminStore((s) => s.initialized);
  const settings = useAdminStore((s) => s.settings);
  const { t, localize } = useTranslation();
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  // Scroll to top on every navigation
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    document.documentElement.lang = language;
    if (language === 'ka') {
      document.documentElement.classList.add('lang-ka');
    } else {
      document.documentElement.classList.remove('lang-ka');
    }
  }, [language]);

  // Set browser tab title from gallery name
  useEffect(() => {
    const name = localize(settings?.galleryName);
    if (name) document.title = name;
  }, [settings?.galleryName, language, localize]);

  // Loading timeout — don't block forever if API is slow
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  const showLoader = !initialized && !isAdmin && !loadingTimeout;

  // Initialize data from API on app load
  useEffect(() => {
    useAdminStore.getState().initialize();
    // Safety: never block longer than 4 seconds
    const timer = setTimeout(() => setLoadingTimeout(true), 4000);
    return () => clearTimeout(timer);
  }, []);

  // Fetch NBG exchange rate on app load
  useEffect(() => {
    const setExchangeRate = useAppStore.getState().setExchangeRate;
    fetchExchangeRate().then((rate) => setExchangeRate(rate));
  }, []);

  // Show branded loading screen while data is being fetched from API (max 4s)
  if (showLoader) {
    return (
      <div className="min-h-screen bg-white dark:bg-black flex flex-col items-center justify-center transition-colors duration-700">
        <h1 className="text-3xl sm:text-4xl font-syncopate font-bold tracking-tighter text-black dark:text-white logo-brand mb-6">
          FOTOATELIER.
        </h1>
        <div className="w-8 h-8 border-2 border-black/10 dark:border-white/10 border-t-black dark:border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (isAdmin) {
    return (
      <AdminGuard>
        <Routes>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/artworks" element={<AdminArtworksPage />} />
            <Route path="/admin/artworks/new" element={<AdminArtworkEditorPage />} />
            <Route path="/admin/artworks/:id" element={<AdminArtworkEditorPage />} />
            <Route path="/admin/categories" element={<AdminCategoriesPage />} />
            <Route path="/admin/artists" element={<AdminArtistsPage />} />
            <Route path="/admin/artists/new" element={<AdminArtistEditorPage />} />
            <Route path="/admin/artists/:id" element={<AdminArtistEditorPage />} />
            <Route path="/admin/exhibitions" element={<AdminExhibitionsPage />} />
            <Route path="/admin/exhibitions/new" element={<AdminExhibitionEditorPage />} />
            <Route path="/admin/exhibitions/:id" element={<AdminExhibitionEditorPage />} />
            <Route path="/admin/art-fairs" element={<AdminArtFairsPage />} />
            <Route path="/admin/art-fairs/new" element={<AdminArtFairEditorPage />} />
            <Route path="/admin/art-fairs/:id" element={<AdminArtFairEditorPage />} />
            <Route path="/admin/dropshop" element={<AdminDropshopPage />} />
            <Route path="/admin/dropshop/new" element={<AdminDropshopEditorPage />} />
            <Route path="/admin/dropshop/:id" element={<AdminDropshopEditorPage />} />
            <Route path="/admin/team" element={<AdminTeamPage />} />
            <Route path="/admin/team/new" element={<AdminTeamEditorPage />} />
            <Route path="/admin/team/:id" element={<AdminTeamEditorPage />} />
            <Route path="/admin/orders" element={<AdminOrdersPage />} />
            <Route path="/admin/orders/:id" element={<AdminOrderDetailPage />} />
            <Route path="/admin/reviews" element={<AdminReviewsPage />} />
            <Route path="/admin/inbox" element={<AdminInboxPage />} />
            <Route path="/admin/subscribers" element={<AdminSubscribersPage />} />
            <Route path="/admin/news" element={<AdminNewsPage />} />
            <Route path="/admin/news/new" element={<AdminNewsEditorPage />} />
            <Route path="/admin/news/:id" element={<AdminNewsEditorPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/faq" element={<AdminFAQPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
          </Route>
        </Routes>
      </AdminGuard>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black text-black dark:text-white transition-colors duration-700">
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-black dark:bg-white origin-left z-[600]"
        style={{ scaleX }}
      />

      <Navbar />
      <BottomNav />
      <CartDrawer />
      <SocialSidebar />

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/artwork/:slug" element={<ArtworkDetailPage />} />
          <Route path="/artists" element={<ArtistsPage />} />
          <Route path="/artists/:slug" element={<ArtistDetailPage />} />
          <Route path="/exhibitions" element={<ExhibitionsPage />} />
          <Route path="/exhibitions/:slug" element={<ExhibitionDetailPage />} />
          <Route path="/art-fairs" element={<ArtFairsPage />} />
          <Route path="/art-fairs/:slug" element={<ArtFairDetailPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/dropshop" element={<DropshopPage />} />
          <Route path="/dropshop/:slug" element={<DropshopDetailPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/cookie-policy" element={<CookiePolicyPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/faq" element={<FAQPage />} />
        </Routes>
      </main>

      <Newsletter />

      <footer className="py-16 pb-28 lg:pb-16 px-6 sm:px-10 bg-[#f9f9f9] dark:bg-[#0a0a0a] border-t border-black/5 dark:border-white/5 transition-colors duration-700">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start gap-10 md:gap-16">
            {/* Brand */}
            <div className="shrink-0">
              <h2 className="text-3xl sm:text-4xl font-syncopate font-bold tracking-tighter text-black dark:text-white logo-brand">
                FOTOATELIER.
              </h2>
              <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-black/20 dark:text-white/20 mt-2">
                {localize(settings?.footerText) || 'Fotoatelier, Tbilisi'}
              </p>
            </div>

            {/* Links */}
            <div className="flex gap-10 sm:gap-14 flex-wrap">
              <div className="space-y-3">
                <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-black/30 dark:text-white/30">
                  {t.nav.home === 'Home' ? 'About Us' : 'ჩვენს შესახებ'}
                </p>
                <div className="flex flex-col gap-2 text-[10px] font-bold uppercase tracking-widest text-black/50 dark:text-white/50">
                  <Link to="/team" className="hover:text-black dark:hover:text-white transition-colors">
                    {t.nav.team}
                  </Link>
                  <Link to="/contact" className="hover:text-black dark:hover:text-white transition-colors">
                    {t.nav.contact}
                  </Link>
                  <Link to="/news" className="hover:text-black dark:hover:text-white transition-colors">
                    {t.news.title}
                  </Link>
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-black/30 dark:text-white/30">
                  {t.nav.home === 'Home' ? 'Legal' : 'სამართლებრივი'}
                </p>
                <div className="flex flex-col gap-2 text-[10px] font-bold uppercase tracking-widest text-black/50 dark:text-white/50">
                  <Link to="/privacy-policy" className="hover:text-black dark:hover:text-white transition-colors">
                    {t.legal.privacyPolicy}
                  </Link>
                  <Link to="/cookie-policy" className="hover:text-black dark:hover:text-white transition-colors">
                    {t.legal.cookiePolicy}
                  </Link>
                  <Link to="/faq" className="hover:text-black dark:hover:text-white transition-colors">
                    FAQ
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom line */}
          <div className="mt-12 pt-6 border-t border-black/5 dark:border-white/5">
            <p className="text-[8px] font-bold uppercase tracking-[0.3em] text-black/15 dark:text-white/15 text-center">
              &copy; {new Date().getFullYear()} {localize(settings?.galleryName) || 'Fotoatelier'} &middot; All rights reserved
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
