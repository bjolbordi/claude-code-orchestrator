import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ShoppingCart, Sun, Moon, Globe } from 'lucide-react';
import { useAppStore, useCartStore } from '@/lib/store';
import { useTranslation } from '@/hooks/useTranslation';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  const { isDarkMode, toggleTheme, language, setLanguage } = useAppStore();
  const { toggleCart, totalItems } = useCartStore();
  const { t } = useTranslation();
  const cartCount = totalItems();

  useEffect(() => {
    const handleScroll = (): void => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: t.nav.home, href: '/' },
    { label: t.nav.artists, href: '/artists' },
    { label: t.nav.exhibitions, href: '/exhibitions' },
    { label: t.nav.artFairs, href: '/art-fairs' },
    { label: t.nav.shop, href: '/shop' },
    { label: t.nav.team, href: '/team' },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-[500] p-6 md:p-10 flex justify-between items-center transition-all duration-700 pointer-events-none ${scrolled ? 'p-4 md:p-6' : ''}`}
      >
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-black dark:text-white font-syncopate font-bold text-xl tracking-tighter cursor-pointer pointer-events-auto"
          onClick={() => navigate('/')}
        >
          FOTOATELIER.
        </motion.div>

        <div className="flex items-center gap-3 pointer-events-auto">
          {/* Desktop nav links */}
          <div className="hidden lg:flex items-center gap-6 mr-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="text-[10px] font-bold uppercase tracking-widest text-black/40 dark:text-white/40 hover:text-black dark:hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Language toggle */}
          <button
            onClick={() => setLanguage(language === 'en' ? 'ka' : 'en')}
            className="w-12 h-12 rounded-full border border-black/5 dark:border-white/5 flex items-center justify-center text-black dark:text-white bg-white/40 dark:bg-black/40 backdrop-blur-md transition-all hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black shadow-sm"
            title={language === 'en' ? 'ქართული' : 'English'}
          >
            <span className="text-[9px] font-bold uppercase">{language === 'en' ? 'KA' : 'EN'}</span>
          </button>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="w-12 h-12 rounded-full border border-black/5 dark:border-white/5 flex items-center justify-center text-black dark:text-white bg-white/40 dark:bg-black/40 backdrop-blur-md transition-all hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black shadow-sm"
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Cart */}
          <button
            onClick={toggleCart}
            className="relative w-12 h-12 rounded-full border border-black/5 dark:border-white/5 flex items-center justify-center text-black dark:text-white bg-white/40 dark:bg-black/40 backdrop-blur-md transition-all hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black shadow-sm"
          >
            <ShoppingCart size={18} />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-black dark:bg-white text-white dark:text-black text-[9px] font-bold flex items-center justify-center rounded-full"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden w-12 h-12 rounded-full border border-black/5 dark:border-white/5 flex items-center justify-center bg-white/40 dark:bg-black/40 backdrop-blur-md text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all shadow-sm"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile full-screen menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-[450] bg-white dark:bg-black flex flex-col justify-center items-center text-center p-10"
          >
            <div className="space-y-12">
              {navLinks.map((link, i) => (
                <motion.h2
                  key={link.href}
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className="text-5xl md:text-7xl font-syncopate font-bold text-black/10 dark:text-white/10 hover:text-black dark:hover:text-white cursor-pointer transition-all uppercase tracking-tighter"
                  onClick={() => {
                    setIsOpen(false);
                    navigate(link.href);
                  }}
                >
                  {link.label}
                </motion.h2>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
