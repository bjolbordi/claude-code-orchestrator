import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin } from 'lucide-react';
import { MOCK_ART_FAIRS } from '@/lib/mock-data';
import { useTranslation } from '@/hooks/useTranslation';
import ArtworkCard from '@/components/ArtworkCard';

const ArtFairsPage: React.FC = () => {
  const { t, localize } = useTranslation();

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 md:px-24">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-20"
        >
          <span className="text-[10px] font-bold tracking-[0.5em] text-black/20 dark:text-white/20 uppercase mb-4 block">
            Gallery Fotoatelier
          </span>
          <h1 className="text-5xl md:text-8xl font-syncopate font-bold text-black dark:text-white uppercase tracking-tighter leading-none">
            {t.artFairs.title}
          </h1>
        </motion.div>

        <div className="space-y-32">
          {MOCK_ART_FAIRS.map((fair, i) => {
            const startDate = new Date(fair.startDate).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            });
            const endDate = new Date(fair.endDate).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <motion.div
                key={fair._id}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15, duration: 0.8 }}
              >
                {/* Fair Header */}
                <div className="flex flex-col md:flex-row gap-12 mb-16">
                  <div className="w-full md:w-1/2 aspect-[16/10] rounded-2xl overflow-hidden bg-[#f9f9f9] dark:bg-[#0a0a0a] border border-black/5 dark:border-white/5">
                    <img
                      src={fair.poster}
                      alt={localize(fair.title)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-center space-y-6">
                    <h3 className="text-3xl md:text-5xl font-syncopate font-bold text-black dark:text-white uppercase tracking-tighter leading-none">
                      {localize(fair.title)}
                    </h3>
                    <p className="text-lg text-black/50 dark:text-white/50 font-light leading-relaxed">
                      {localize(fair.description)}
                    </p>
                    <div className="flex flex-col gap-3 text-[10px] font-bold uppercase tracking-widest text-black/40 dark:text-white/40">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} />
                        {startDate} &mdash; {endDate}
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin size={14} />
                        {localize(fair.location)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Artworks for sale at the fair */}
                {fair.artworks.length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.5em] text-black/30 dark:text-white/30 mb-8">
                      Available Works
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8">
                      {fair.artworks.map((artwork) => (
                        <ArtworkCard key={artwork._id} artwork={artwork} />
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ArtFairsPage;
