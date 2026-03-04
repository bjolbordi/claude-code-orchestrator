import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import type { Artwork } from '@/types';
import { useTranslation, useCurrency } from '@/hooks/useTranslation';
import { useCartStore } from '@/lib/store';
import { useUserStore } from '@/lib/user-store';

interface ArtworkCardProps {
  artwork: Artwork;
}

const ArtworkCard: React.FC<ArtworkCardProps> = ({ artwork }) => {
  const navigate = useNavigate();
  const { t, localize } = useTranslation();
  const { formatPrice } = useCurrency();
  const addItem = useCartStore((s) => s.addItem);
  const currentUser = useUserStore((s) => s.currentUser);
  const toggleWishlist = useUserStore((s) => s.toggleWishlist);
  const toggleGuestWishlist = useUserStore((s) => s.toggleGuestWishlist);
  const guestWishlist = useUserStore((s) => s.guestWishlist);

  const wishlisted = currentUser
    ? currentUser.wishlist.includes(artwork._id)
    : guestWishlist.includes(artwork._id);

  const artistName =
    typeof artwork.artist === 'string'
      ? artwork.artist
      : localize(artwork.artist.name);

  return (
    <div
      className="group cursor-pointer"
      onClick={() => navigate(`/artwork/${artwork.slug}`)}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#f9f9f9] dark:bg-[#0a0a0a] mb-3 rounded-xl border border-black/5 dark:border-white/5 transition-all duration-500 group-hover:shadow-xl group-hover:shadow-black/5 dark:group-hover:shadow-white/5">
        <img
          src={artwork.images[0]}
          className="w-full h-full object-cover grayscale-[0.2] transition-transform duration-700 group-hover:scale-110"
          alt={localize(artwork.title)}
        />
        <div className="absolute inset-0 bg-white/0 dark:bg-black/0 group-hover:bg-white/10 dark:group-hover:bg-black/10 transition-colors" />

        <button
          onClick={(e) => {
            e.stopPropagation();
            addItem(artwork, 'unframed');
          }}
          className="absolute bottom-3 left-3 right-3 py-2 bg-white/90 dark:bg-black/90 backdrop-blur-md text-black dark:text-white rounded-lg opacity-100 translate-y-0 lg:opacity-0 lg:translate-y-2 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 transition-all font-bold uppercase tracking-widest text-[8px] shadow-lg"
        >
          Add to Cart
        </button>

        {/* Wishlist heart */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (currentUser) {
              toggleWishlist(artwork._id);
            } else {
              toggleGuestWishlist(artwork._id);
            }
          }}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full backdrop-blur-sm flex items-center justify-center transition-all z-10 ${
            wishlisted
              ? 'bg-red-500/90 text-white shadow-md'
              : 'bg-white/70 dark:bg-black/70 text-black/40 dark:text-white/40 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 hover:text-red-500'
          }`}
        >
          <Heart size={14} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>

        {artwork.rarity === 'unique' && (
          <div className="absolute top-3 left-3 px-2 py-1 bg-black/80 dark:bg-white/80 text-white dark:text-black rounded-full text-[8px] font-bold uppercase tracking-wider">
            Unique
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1 px-1">
        <h3 className="text-[11px] font-bold uppercase tracking-tight text-black dark:text-white line-clamp-1 transition-colors duration-700">
          {localize(artwork.title)}
        </h3>
        <p className="text-[9px] text-black/40 dark:text-white/40 tracking-wider truncate">
          {artistName}
        </p>
        <div className="flex justify-between items-center">
          <p className="text-[8px] font-bold text-black/30 dark:text-white/30 uppercase tracking-widest transition-colors duration-700">
            {artwork.category}
          </p>
          <span className="text-[10px] font-bold font-syncopate text-black dark:text-white transition-colors duration-700">
            {formatPrice(artwork.price.amount)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ArtworkCard;
