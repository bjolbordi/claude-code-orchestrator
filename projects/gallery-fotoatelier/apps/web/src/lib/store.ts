import { create } from 'zustand';
import type { CartItem, Artwork, Language, Currency, FrameOption } from '@/types';

// ============================================================================
// CART STORE
// ============================================================================

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addItem: (artwork: Artwork, frame: FrameOption, quantity?: number) => void;
  removeItem: (artworkId: string) => void;
  updateQuantity: (artworkId: string, quantity: number) => void;
  updateFrame: (artworkId: string, frame: FrameOption) => void;
  clearCart: () => void;
  toggleCart: () => void;
  totalItems: () => number;
  subtotal: () => number;
}

function calculateItemPrice(artwork: Artwork, frame: FrameOption, quantity: number): number {
  let basePrice = artwork.price.amount;
  if (frame === 'black' || frame === 'white') {
    basePrice = Math.round(basePrice * 1.15);
  }
  return basePrice * quantity;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  isOpen: false,

  addItem: (artwork, frame, quantity = 1) => {
    set((state) => {
      const existing = state.items.find(
        (i) => i.artwork._id === artwork._id && i.frame === frame,
      );
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.artwork._id === artwork._id && i.frame === frame
              ? {
                  ...i,
                  quantity: i.quantity + quantity,
                  totalPrice: calculateItemPrice(artwork, frame, i.quantity + quantity),
                }
              : i,
          ),
        };
      }
      return {
        items: [
          ...state.items,
          {
            artwork,
            quantity,
            frame,
            totalPrice: calculateItemPrice(artwork, frame, quantity),
          },
        ],
      };
    });
  },

  removeItem: (artworkId) => {
    set((state) => ({
      items: state.items.filter((i) => i.artwork._id !== artworkId),
    }));
  },

  updateQuantity: (artworkId, quantity) => {
    if (quantity < 1) return;
    set((state) => ({
      items: state.items.map((i) =>
        i.artwork._id === artworkId
          ? {
              ...i,
              quantity,
              totalPrice: calculateItemPrice(i.artwork, i.frame, quantity),
            }
          : i,
      ),
    }));
  },

  updateFrame: (artworkId, frame) => {
    set((state) => ({
      items: state.items.map((i) =>
        i.artwork._id === artworkId
          ? {
              ...i,
              frame,
              totalPrice: calculateItemPrice(i.artwork, frame, i.quantity),
            }
          : i,
      ),
    }));
  },

  clearCart: () => set({ items: [] }),
  toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
  totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
  subtotal: () => get().items.reduce((sum, i) => sum + i.totalPrice, 0),
}));

// ============================================================================
// APP STORE (theme, language, currency)
// ============================================================================

interface AppState {
  isDarkMode: boolean;
  language: Language;
  currency: Currency;
  exchangeRate: number;
  exchangeRateDate: string;
  toggleTheme: () => void;
  setLanguage: (lang: Language) => void;
  setCurrency: (cur: Currency) => void;
  setExchangeRate: (rate: number, date?: string) => void;
}

function loadCachedRate(): number {
  try {
    const raw = localStorage.getItem('gallery-nbg-rate');
    if (raw) {
      const { rate } = JSON.parse(raw) as { rate: number };
      if (typeof rate === 'number' && rate > 0) return rate;
    }
  } catch { /* use fallback */ }
  return 2.67;
}

export const useAppStore = create<AppState>((set) => ({
  isDarkMode: localStorage.getItem('gallery-theme') === 'dark',
  language: (localStorage.getItem('gallery-lang') as Language) || 'en',
  currency: (localStorage.getItem('gallery-currency') as Currency) || 'USD',
  exchangeRate: loadCachedRate(),
  exchangeRateDate: '',

  toggleTheme: () =>
    set((state) => {
      const next = !state.isDarkMode;
      localStorage.setItem('gallery-theme', next ? 'dark' : 'light');
      if (next) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return { isDarkMode: next };
    }),

  setLanguage: (lang) => {
    localStorage.setItem('gallery-lang', lang);
    set({ language: lang });
  },

  setCurrency: (cur) => {
    localStorage.setItem('gallery-currency', cur);
    set({ currency: cur });
  },

  setExchangeRate: (rate, date) => set({ exchangeRate: rate, exchangeRateDate: date || '' }),
}));
