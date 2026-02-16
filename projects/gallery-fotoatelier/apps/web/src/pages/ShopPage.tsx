import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { Search, SlidersHorizontal, Filter } from 'lucide-react';
import ArtworkCard from '@/components/ArtworkCard';
import { MOCK_ARTWORKS, getMockCategories } from '@/lib/mock-data';
import { useTranslation, useCurrency } from '@/hooks/useTranslation';
import type { SizeClass, Rarity } from '@/types';

const SIZE_OPTIONS: Array<{ id: SizeClass; label: string }> = [
  { id: 'small', label: 'Small (<40cm)' },
  { id: 'medium', label: 'Medium (40-100cm)' },
  { id: 'large', label: 'Large (>100cm)' },
];

const RARITY_OPTIONS: Array<{ id: Rarity; label: string }> = [
  { id: 'unique', label: 'Unique' },
  { id: 'limited', label: 'Limited Edition' },
  { id: 'open', label: 'Open Edition' },
];

const PRICE_RANGES = [
  { label: 'Under $100', min: 0, max: 10000 },
  { label: '$101 - $500', min: 10100, max: 50000 },
  { label: '$501 - $1000', min: 50100, max: 100000 },
  { label: 'Over $1001', min: 100100, max: Infinity },
];

const SORT_OPTIONS = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'newest', label: 'Newest' },
] as const;

const ShopPage: React.FC = () => {
  const { t } = useTranslation();
  const categories = getMockCategories();

  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<string>('recommended');
  const [selectedSize, setSelectedSize] = useState<SizeClass | null>(null);
  const [selectedRarity, setSelectedRarity] = useState<Rarity | null>(null);
  const [selectedPriceRange, setSelectedPriceRange] = useState<number | null>(null);

  const filteredItems = useMemo(() => {
    let items = [...MOCK_ARTWORKS].filter((a) => a.isForSale);

    if (activeCategory !== 'All') {
      items = items.filter((a) => a.category === activeCategory);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      items = items.filter(
        (a) =>
          a.title.en.toLowerCase().includes(q) ||
          a.title.ka.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q),
      );
    }
    if (selectedSize) {
      items = items.filter((a) => a.sizeClass === selectedSize);
    }
    if (selectedRarity) {
      items = items.filter((a) => a.rarity === selectedRarity);
    }
    if (selectedPriceRange !== null) {
      const range = PRICE_RANGES[selectedPriceRange];
      if (range) {
        items = items.filter(
          (a) => a.price.amount >= range.min && a.price.amount <= range.max,
        );
      }
    }

    if (sortBy === 'price-asc') {
      items.sort((a, b) => a.price.amount - b.price.amount);
    } else if (sortBy === 'price-desc') {
      items.sort((a, b) => b.price.amount - a.price.amount);
    } else if (sortBy === 'newest') {
      items.sort((a, b) => b.year - a.year);
    }

    return items;
  }, [activeCategory, searchQuery, sortBy, selectedSize, selectedRarity, selectedPriceRange]);

  return (
    <div className="min-h-screen pt-24 flex flex-col md:flex-row">
      {/* Sidebar Filters */}
      <aside className="w-full md:w-80 lg:w-96 p-8 md:p-12 border-r border-black/5 dark:border-white/5 overflow-y-auto space-y-12 bg-[#fafafa] dark:bg-[#050505] transition-colors duration-700">
        {/* Search */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-black/30 dark:text-white/30">
              {t.shop.filters}
            </h4>
            <Search size={14} className="text-black/20 dark:text-white/20" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.shop.searchPlaceholder}
            className="w-full bg-transparent border-b border-black/10 dark:border-white/10 py-4 font-light text-lg outline-none focus:border-black dark:focus:border-white text-black dark:text-white transition-all placeholder:text-black/10 dark:placeholder:text-white/10"
          />
        </div>

        {/* Categories */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-black/30 dark:text-white/30">
              {t.shop.categories}
            </h4>
            <Filter size={14} className="text-black/20 dark:text-white/20" />
          </div>
          <div className="flex flex-col gap-3">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`text-left px-6 py-4 rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${activeCategory === cat ? 'bg-black dark:bg-white text-white dark:text-black shadow-xl' : 'bg-white/50 dark:bg-white/5 border border-black/5 dark:border-white/5 text-black/40 dark:text-white/40 hover:border-black/20 dark:hover:border-white/20'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Size */}
        <div className="space-y-6">
          <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-black/30 dark:text-white/30">
            {t.shop.size}
          </h4>
          <div className="flex flex-col gap-2">
            {SIZE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setSelectedSize(selectedSize === opt.id ? null : opt.id)}
                className={`text-left px-5 py-3 rounded-xl border text-[9px] font-bold uppercase tracking-widest transition-all ${selectedSize === opt.id ? 'border-black dark:border-white bg-black dark:bg-white text-white dark:text-black' : 'border-black/5 dark:border-white/5 text-black dark:text-white'}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Price */}
        <div className="space-y-6">
          <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-black/30 dark:text-white/30">
            {t.shop.price}
          </h4>
          <div className="flex flex-col gap-2">
            {PRICE_RANGES.map((range, idx) => (
              <button
                key={range.label}
                onClick={() => setSelectedPriceRange(selectedPriceRange === idx ? null : idx)}
                className={`text-left px-5 py-3 rounded-xl border text-[9px] font-bold uppercase tracking-widest transition-all ${selectedPriceRange === idx ? 'border-black dark:border-white bg-black dark:bg-white text-white dark:text-black' : 'border-black/5 dark:border-white/5 text-black dark:text-white'}`}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>

        {/* Rarity */}
        <div className="space-y-6">
          <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-black/30 dark:text-white/30">
            {t.shop.rarity}
          </h4>
          <div className="flex flex-col gap-2">
            {RARITY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setSelectedRarity(selectedRarity === opt.id ? null : opt.id)}
                className={`text-left px-5 py-3 rounded-xl border text-[9px] font-bold uppercase tracking-widest transition-all ${selectedRarity === opt.id ? 'border-black dark:border-white bg-black dark:bg-white text-white dark:text-black' : 'border-black/5 dark:border-white/5 text-black dark:text-white'}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sort */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-black/30 dark:text-white/30">
              {t.shop.sort}
            </h4>
            <SlidersHorizontal size={14} className="text-black/20 dark:text-white/20" />
          </div>
          <div className="space-y-2">
            {SORT_OPTIONS.map((sort) => (
              <button
                key={sort.id}
                onClick={() => setSortBy(sort.id)}
                className={`w-full text-left flex items-center gap-3 px-5 py-3.5 rounded-xl border text-[9px] font-bold uppercase tracking-widest transition-all ${sortBy === sort.id ? 'border-black dark:border-white bg-black dark:bg-white text-white dark:text-black' : 'border-black/5 dark:border-white/5 text-black dark:text-white'}`}
              >
                <div
                  className={`w-1.5 h-1.5 rounded-full ${sortBy === sort.id ? 'bg-white dark:bg-black' : 'bg-black/10 dark:bg-white/10'}`}
                />
                {sort.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Grid */}
      <main className="flex-1 overflow-y-auto p-8 md:p-12 bg-white dark:bg-black custom-scrollbar transition-colors duration-700">
        <div className="mb-12 flex justify-between items-end">
          <div className="space-y-2">
            <h3 className="text-3xl font-syncopate font-bold text-black dark:text-white uppercase tracking-tighter transition-colors duration-700">
              {activeCategory}{' '}
              <span className="text-black/20 dark:text-white/20 font-light">
                ({filteredItems.length})
              </span>
            </h3>
            <div className="h-1 w-12 bg-black dark:bg-white transition-colors duration-700" />
          </div>
        </div>

        <LayoutGroup>
          <motion.div
            layout
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredItems.map((artwork) => (
                <motion.div
                  layout
                  key={artwork._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                >
                  <ArtworkCard artwork={artwork} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </LayoutGroup>

        {filteredItems.length === 0 && (
          <div className="h-[60vh] flex flex-col items-center justify-center py-24 text-center space-y-6">
            <Search size={40} className="text-black/10 dark:text-white/10" />
            <p className="text-black/30 dark:text-white/30 font-bold uppercase tracking-widest text-[10px]">
              {t.shop.noResults}
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default ShopPage;
