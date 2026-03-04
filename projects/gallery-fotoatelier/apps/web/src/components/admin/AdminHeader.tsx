import React from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useAppStore } from '@/lib/store';

const BREADCRUMB_MAP: Record<string, string> = {
  '/admin': 'Dashboard',
  '/admin/artworks': 'Artworks',
  '/admin/artworks/new': 'New Artwork',
  '/admin/artists': 'Artists',
  '/admin/artists/new': 'New Artist',
  '/admin/exhibitions': 'Exhibitions',
  '/admin/exhibitions/new': 'New Exhibition',
  '/admin/art-fairs': 'Art Fairs',
  '/admin/art-fairs/new': 'New Art Fair',
  '/admin/team': 'Team',
  '/admin/team/new': 'New Member',
  '/admin/orders': 'Orders',
  '/admin/settings': 'Settings',
};

const AdminHeader: React.FC = () => {
  const location = useLocation();
  const { isDarkMode, toggleTheme } = useAppStore();

  const breadcrumb = BREADCRUMB_MAP[location.pathname] || 'Admin';

  return (
    <header className="h-14 border-b border-black/[0.04] dark:border-white/[0.04] bg-white/80 dark:bg-black/80 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-[150]">
      <motion.h2
        key={breadcrumb}
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="text-[11px] font-bold uppercase tracking-[0.2em] text-black/40 dark:text-white/40"
      >
        {breadcrumb}
      </motion.h2>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-black/30 dark:text-white/30 hover:text-black dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-all"
        >
          <motion.div
            animate={{ rotate: isDarkMode ? 180 : 0 }}
            transition={{ duration: 0.4 }}
          >
            {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
          </motion.div>
        </button>
      </div>
    </header>
  );
};

export default AdminHeader;
