import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin } from 'lucide-react';
import { MOCK_EXHIBITIONS } from '@/lib/mock-data';
import { useTranslation } from '@/hooks/useTranslation';

const ExhibitionsPage: React.FC = () => {
  const { t, localize } = useTranslation();

  const current = MOCK_EXHIBITIONS.filter((e) => e.isCurrent);
  const upcoming = MOCK_EXHIBITIONS.filter((e) => !e.isCurrent);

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
            {t.exhibitions.title}
          </h1>
        </motion.div>

        {/* Current Exhibitions */}
        {current.length > 0 && (
          <section className="mb-24">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.5em] text-black/30 dark:text-white/30 mb-12">
              {t.exhibitions.current}
            </h2>
            <div className="space-y-16">
              {current.map((exhibition, i) => (
                <ExhibitionCard key={exhibition._id} exhibition={exhibition} index={i} localize={localize} />
              ))}
            </div>
          </section>
        )}

        {/* Upcoming */}
        {upcoming.length > 0 && (
          <section>
            <h2 className="text-[10px] font-bold uppercase tracking-[0.5em] text-black/30 dark:text-white/30 mb-12">
              {t.exhibitions.upcoming}
            </h2>
            <div className="space-y-16">
              {upcoming.map((exhibition, i) => (
                <ExhibitionCard key={exhibition._id} exhibition={exhibition} index={i} localize={localize} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

interface ExhibitionCardProps {
  exhibition: (typeof MOCK_EXHIBITIONS)[number];
  index: number;
  localize: (text: { ka: string; en: string }) => string;
}

const ExhibitionCard: React.FC<ExhibitionCardProps> = ({
  exhibition,
  index,
  localize,
}) => {
  const startDate = new Date(exhibition.startDate).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const endDate = new Date(exhibition.endDate).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.15, duration: 0.8 }}
      className="flex flex-col md:flex-row gap-12 group"
    >
      <div className="w-full md:w-1/2 aspect-[16/10] rounded-2xl overflow-hidden bg-[#f9f9f9] dark:bg-[#0a0a0a] border border-black/5 dark:border-white/5">
        <img
          src={exhibition.poster}
          alt={localize(exhibition.title)}
          className="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
        />
      </div>
      <div className="flex-1 flex flex-col justify-center space-y-6">
        {exhibition.isCurrent && (
          <span className="inline-flex items-center self-start gap-2 px-4 py-1.5 bg-green-50 dark:bg-green-500/10 text-green-600 rounded-full text-[9px] font-bold uppercase tracking-wider">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            Current
          </span>
        )}
        <h3 className="text-3xl md:text-5xl font-syncopate font-bold text-black dark:text-white uppercase tracking-tighter leading-none">
          {localize(exhibition.title)}
        </h3>
        <p className="text-lg text-black/50 dark:text-white/50 font-light leading-relaxed">
          {localize(exhibition.description)}
        </p>
        <div className="flex flex-col gap-3 text-[10px] font-bold uppercase tracking-widest text-black/40 dark:text-white/40">
          <div className="flex items-center gap-2">
            <Calendar size={14} />
            {startDate} &mdash; {endDate}
          </div>
          <div className="flex items-center gap-2">
            <MapPin size={14} />
            {localize(exhibition.location)}
          </div>
        </div>
        <div className="flex gap-3 flex-wrap">
          {exhibition.artists.map((artist) => (
            <span
              key={artist._id}
              className="px-4 py-2 bg-black/5 dark:bg-white/5 rounded-full text-[9px] font-bold uppercase tracking-wider"
            >
              {localize(artist.name)}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default ExhibitionsPage;
