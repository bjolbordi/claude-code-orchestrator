import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import Navbar from '@/components/Navbar';
import HomePage from '@/pages/HomePage';
import ShopPage from '@/pages/ShopPage';
import ArtworkDetailPage from '@/pages/ArtworkDetailPage';
import ArtistsPage from '@/pages/ArtistsPage';
import ArtistDetailPage from '@/pages/ArtistDetailPage';
import ExhibitionsPage from '@/pages/ExhibitionsPage';
import ArtFairsPage from '@/pages/ArtFairsPage';
import TeamPage from '@/pages/TeamPage';
import CartDrawer from '@/components/CartDrawer';

const App: React.FC = () => {
  const isDarkMode = useAppStore((s) => s.isDarkMode);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  return (
    <div className="min-h-screen bg-white dark:bg-black text-black dark:text-white transition-colors duration-700">
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-black dark:bg-white origin-left z-[600]"
        style={{ scaleX }}
      />

      <Navbar />
      <CartDrawer />

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/artwork/:slug" element={<ArtworkDetailPage />} />
          <Route path="/artists" element={<ArtistsPage />} />
          <Route path="/artists/:slug" element={<ArtistDetailPage />} />
          <Route path="/exhibitions" element={<ExhibitionsPage />} />
          <Route path="/art-fairs" element={<ArtFairsPage />} />
          <Route path="/team" element={<TeamPage />} />
        </Routes>
      </main>

      <footer className="py-20 px-10 bg-[#f9f9f9] dark:bg-[#0a0a0a] border-t border-black/5 dark:border-white/5 transition-colors duration-700">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
          <h2 className="text-4xl font-syncopate font-bold tracking-tighter text-black dark:text-white">
            FOTOATELIER.
          </h2>
          <div className="flex gap-8 text-[10px] font-bold uppercase tracking-widest text-black/40 dark:text-white/40">
            <a href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" className="hover:text-black dark:hover:text-white transition-colors">
              Instagram
            </a>
            <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" className="hover:text-black dark:hover:text-white transition-colors">
              Facebook
            </a>
            <a href="/team" className="hover:text-black dark:hover:text-white transition-colors">
              Team
            </a>
          </div>
          <p className="text-[9px] font-bold uppercase tracking-widest text-black/20 dark:text-white/20">
            Gallery Fotoatelier, Tbilisi
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
