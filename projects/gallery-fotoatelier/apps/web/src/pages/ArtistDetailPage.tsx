import React from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MOCK_ARTISTS, MOCK_ARTWORKS } from '@/lib/mock-data';
import { useTranslation } from '@/hooks/useTranslation';
import ArtworkCard from '@/components/ArtworkCard';

const ArtistDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { t, localize } = useTranslation();

  const artist = MOCK_ARTISTS.find((a) => a.slug === slug);
  const artworks = MOCK_ARTWORKS.filter((w) => {
    if (typeof w.artist === 'string') return false;
    return w.artist._id === artist?._id;
  });

  if (!artist) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-24">
        <p className="text-black/30 dark:text-white/30">Artist not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 md:px-24">
      <div className="max-w-7xl mx-auto">
        {/* Artist Header */}
        <div className="flex flex-col md:flex-row gap-16 mb-24">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="w-full md:w-80 aspect-[3/4] rounded-2xl overflow-hidden bg-[#f9f9f9] dark:bg-[#0a0a0a] border border-black/5 dark:border-white/5 flex-shrink-0"
          >
            <img
              src={artist.portrait}
              alt={localize(artist.name)}
              className="w-full h-full object-cover"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="flex-1 flex flex-col justify-center"
          >
            <span className="text-[10px] font-bold tracking-[0.5em] text-black/20 dark:text-white/20 uppercase mb-4 block">
              {t.artists.title}
            </span>
            <h1 className="text-5xl md:text-7xl font-syncopate font-bold text-black dark:text-white uppercase tracking-tighter leading-none mb-8">
              {localize(artist.name)}
            </h1>
            <p className="text-xl text-black/50 dark:text-white/50 font-light leading-relaxed max-w-2xl">
              {localize(artist.bio)}
            </p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-black/30 dark:text-white/30 mt-6">
              {artist.artworkCount} {t.artists.works}
            </p>
          </motion.div>
        </div>

        {/* Artworks Grid */}
        <div>
          <h2 className="text-3xl font-syncopate font-bold text-black dark:text-white uppercase tracking-tighter mb-12">
            {t.artists.works}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8">
            {artworks.map((artwork) => (
              <ArtworkCard key={artwork._id} artwork={artwork} />
            ))}
          </div>
          {artworks.length === 0 && (
            <p className="text-black/30 dark:text-white/30 text-center py-20">
              No artworks available
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ArtistDetailPage;
