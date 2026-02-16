import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  Truck,
  RotateCcw,
  Plus,
  Minus,
  Zap,
  Info,
  Compass,
} from 'lucide-react';
import { MOCK_ARTWORKS } from '@/lib/mock-data';
import { useTranslation, useCurrency } from '@/hooks/useTranslation';
import { useCartStore } from '@/lib/store';
import type { FrameOption, Artwork } from '@/types';

const FRAME_OPTIONS: Array<{ id: FrameOption; multiplier: number }> = [
  { id: 'unframed', multiplier: 1 },
  { id: 'black', multiplier: 1.15 },
  { id: 'white', multiplier: 1.15 },
  { id: 'custom', multiplier: 1 },
];

const ArtworkDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { t, localize } = useTranslation();
  const { formatPrice } = useCurrency();
  const addItem = useCartStore((s) => s.addItem);

  const artwork = MOCK_ARTWORKS.find((a) => a.slug === slug);

  const [currentImg, setCurrentImg] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedFrame, setSelectedFrame] = useState<FrameOption>('unframed');
  const [activeTab, setActiveTab] = useState<'details' | 'artist' | 'shipping'>('details');

  if (!artwork) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-24">
        <p className="text-black/30 dark:text-white/30">Artwork not found</p>
      </div>
    );
  }

  const images = artwork.images;
  const artistName =
    typeof artwork.artist === 'string'
      ? artwork.artist
      : localize(artwork.artist.name);

  const frameMultiplier = FRAME_OPTIONS.find((f) => f.id === selectedFrame)?.multiplier ?? 1;
  const unitPrice = Math.round(artwork.price.amount * frameMultiplier);
  const totalPrice = unitPrice * quantity;

  const next = (): void => setCurrentImg((p) => (p + 1) % images.length);
  const prev = (): void => setCurrentImg((p) => (p - 1 + images.length) % images.length);

  const handleAddToCart = (): void => {
    addItem(artwork, selectedFrame, quantity);
  };

  const frameLabels: Record<FrameOption, string> = {
    unframed: t.artwork.unframed,
    black: t.artwork.blackFrame,
    white: t.artwork.whiteFrame,
    custom: t.artwork.customFrame,
  };

  return (
    <div className="min-h-screen pt-0 flex flex-col lg:flex-row">
      {/* Image Section */}
      <div className="flex-[1.4] relative bg-[#f9f9f9] dark:bg-[#0a0a0a] overflow-hidden group transition-colors duration-700">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentImg}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            className="w-full h-full min-h-[50vh] lg:min-h-screen"
          >
            <img
              src={images[currentImg]}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
              alt={localize(artwork.title)}
            />
          </motion.div>
        </AnimatePresence>

        {images.length > 1 && (
          <div className="absolute bottom-12 left-12 flex items-center gap-8 text-black dark:text-white bg-white/80 dark:bg-black/80 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-black/5 dark:border-white/5 z-20">
            <div className="flex gap-2">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentImg(i)}
                  className={`h-1 transition-all duration-500 rounded-full ${currentImg === i ? 'bg-black dark:bg-white w-12' : 'bg-black/10 dark:bg-white/10 w-4'}`}
                />
              ))}
            </div>
            <div className="flex gap-4">
              <button
                onClick={prev}
                className="p-2 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black rounded-full transition-all border border-black/5 dark:border-white/5"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={next}
                className="p-2 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black rounded-full transition-all border border-black/5 dark:border-white/5"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Details Section */}
      <div className="flex-1 bg-white dark:bg-black p-8 md:p-16 lg:p-20 overflow-y-auto flex flex-col custom-scrollbar transition-colors duration-700">
        <header className="mb-12 space-y-6">
          <div className="space-y-2">
            <span className="inline-block px-4 py-1.5 bg-black/5 dark:bg-white/5 rounded-full text-[9px] font-bold tracking-[0.3em] text-black/50 dark:text-white/50 uppercase">
              {artwork.category}
            </span>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-syncopate font-bold text-black dark:text-white uppercase tracking-tighter leading-none">
              {localize(artwork.title)}
            </h2>
            <p className="text-xl text-black/40 dark:text-white/40 font-light italic">
              {t.artwork.by} {artistName}
            </p>
          </div>

          <div className="flex items-center gap-6">
            <span className="text-3xl font-syncopate font-bold">{formatPrice(unitPrice)}</span>
            {artwork.isForSale && (
              <div className="flex items-center gap-2 text-green-500 bg-green-50 dark:bg-green-500/10 px-3 py-1 rounded-full">
                <Zap size={12} fill="currentColor" />
                <span className="text-[10px] font-bold uppercase tracking-widest">
                  {t.artwork.inStock}
                </span>
              </div>
            )}
          </div>
        </header>

        {/* Tabs */}
        <nav className="flex gap-8 border-b border-black/5 dark:border-white/5 mb-10 pb-4">
          {[
            { id: 'details' as const, label: t.artwork.aboutWork, icon: <Info size={14} /> },
            { id: 'artist' as const, label: t.artwork.aboutArtist, icon: <Compass size={14} /> },
            { id: 'shipping' as const, label: t.artwork.shipping, icon: <Truck size={14} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] transition-all relative ${activeTab === tab.id ? 'text-black dark:text-white' : 'text-black/30 dark:text-white/30'}`}
            >
              {tab.icon} {tab.label}
              {activeTab === tab.id && (
                <motion.div
                  layoutId="detail-tab"
                  className="absolute -bottom-[17px] left-0 right-0 h-0.5 bg-black dark:bg-white"
                />
              )}
            </button>
          ))}
        </nav>

        <div className="flex-1 mb-12">
          {activeTab === 'details' && (
            <div className="space-y-6">
              <p className="text-black/60 dark:text-white/60 text-xl font-light leading-relaxed">
                {localize(artwork.description)}
              </p>
              <div className="grid grid-cols-2 gap-4 mt-8">
                <div className="border-b border-black/5 dark:border-white/5 pb-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-black/30 dark:text-white/30">
                    {t.artwork.medium}
                  </span>
                  <p className="text-sm font-bold mt-1">{localize(artwork.medium)}</p>
                </div>
                <div className="border-b border-black/5 dark:border-white/5 pb-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-black/30 dark:text-white/30">
                    {t.artwork.dimensions}
                  </span>
                  <p className="text-sm font-bold mt-1">
                    {artwork.dimensions.width} x {artwork.dimensions.height} {artwork.dimensions.unit}
                  </p>
                </div>
                <div className="border-b border-black/5 dark:border-white/5 pb-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-black/30 dark:text-white/30">
                    {t.artwork.year}
                  </span>
                  <p className="text-sm font-bold mt-1">{artwork.year}</p>
                </div>
                <div className="border-b border-black/5 dark:border-white/5 pb-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-black/30 dark:text-white/30">
                    {t.artwork.rarity}
                  </span>
                  <p className="text-sm font-bold mt-1 capitalize">{artwork.rarity}</p>
                </div>
                {artwork.edition && (
                  <div className="border-b border-black/5 dark:border-white/5 pb-4">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-black/30 dark:text-white/30">
                      {t.artwork.edition}
                    </span>
                    <p className="text-sm font-bold mt-1">
                      {artwork.edition.current} / {artwork.edition.total}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'artist' && (
            <div className="space-y-6">
              {typeof artwork.artist !== 'string' && (
                <>
                  <div className="flex items-center gap-6">
                    <img
                      src={artwork.artist.portrait}
                      alt={localize(artwork.artist.name)}
                      className="w-20 h-20 rounded-full object-cover"
                    />
                    <div>
                      <h4 className="text-lg font-bold">{localize(artwork.artist.name)}</h4>
                      <p className="text-sm text-black/40 dark:text-white/40">
                        {artwork.artist.artworkCount} {t.artists.works}
                      </p>
                    </div>
                  </div>
                  <p className="text-black/60 dark:text-white/60 text-lg font-light leading-relaxed">
                    {localize(artwork.artist.bio)}
                  </p>
                </>
              )}
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="space-y-8">
              <div className="flex items-center gap-6 p-6 rounded-2xl border border-black/5 dark:border-white/5">
                <div className="w-12 h-12 bg-black/5 dark:bg-white/5 rounded-full flex items-center justify-center">
                  <ShieldCheck size={24} className="text-black/40 dark:text-white/40" />
                </div>
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-widest">
                    {t.artwork.authentication}
                  </h4>
                </div>
              </div>
              <div className="flex items-center gap-6 p-6 rounded-2xl border border-black/5 dark:border-white/5">
                <div className="w-12 h-12 bg-black/5 dark:bg-white/5 rounded-full flex items-center justify-center">
                  <Truck size={24} className="text-black/40 dark:text-white/40" />
                </div>
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-widest">
                    {t.artwork.shippingInfo}
                  </h4>
                </div>
              </div>
              <div className="flex items-center gap-6 p-6 rounded-2xl border border-black/5 dark:border-white/5">
                <div className="w-12 h-12 bg-black/5 dark:bg-white/5 rounded-full flex items-center justify-center">
                  <RotateCcw size={24} className="text-black/40 dark:text-white/40" />
                </div>
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-widest">
                    {t.artwork.returnInfo}
                  </h4>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Frame Selection */}
        <div className="space-y-4 mb-8">
          <span className="text-[10px] font-bold uppercase tracking-widest text-black/40 dark:text-white/40">
            {t.artwork.frame}
          </span>
          <div className="grid grid-cols-2 gap-3">
            {FRAME_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => opt.id !== 'custom' && setSelectedFrame(opt.id)}
                className={`px-4 py-3 rounded-xl border text-[9px] font-bold uppercase tracking-widest transition-all ${selectedFrame === opt.id ? 'border-black dark:border-white bg-black dark:bg-white text-white dark:text-black' : 'border-black/5 dark:border-white/5 text-black dark:text-white'} ${opt.id === 'custom' ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {frameLabels[opt.id]}
              </button>
            ))}
          </div>
        </div>

        {/* Quantity & Buy */}
        <div className="mt-auto space-y-6 pt-12 border-t border-black/5 dark:border-white/5">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-black/40 dark:text-white/40">
                {t.artwork.quantity}
              </span>
              <div className="flex items-center gap-8 bg-black/5 dark:bg-white/5 p-2 rounded-full">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 bg-white dark:bg-black rounded-full flex items-center justify-center hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all shadow-sm"
                >
                  <Minus size={14} />
                </button>
                <span className="text-lg font-bold font-syncopate min-w-[2ch] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-10 h-10 bg-white dark:bg-black rounded-full flex items-center justify-center hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all shadow-sm"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold uppercase tracking-widest text-black/40 dark:text-white/40 block mb-2">
                {t.artwork.total}
              </span>
              <span className="text-3xl font-syncopate font-bold">
                {formatPrice(totalPrice)}
              </span>
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            className="w-full py-8 bg-black dark:bg-white text-white dark:text-black text-xs font-bold uppercase tracking-[0.4em] rounded-3xl hover:bg-black/90 dark:hover:bg-white/90 active:scale-95 transition-all shadow-2xl flex items-center justify-center gap-4"
          >
            {t.shop.addToCart} <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ArtworkDetailPage;
