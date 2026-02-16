import { describe, it, expect, beforeEach } from 'vitest';
import { useCartStore, useAppStore } from '../lib/store';
import type { Artwork } from '../types';

const mockArtwork: Artwork = {
  _id: 'test-1',
  title: { ka: 'ტესტი', en: 'Test Artwork' },
  artist: 'Test Artist',
  description: { ka: 'აღწერა', en: 'Description' },
  images: ['https://example.com/img.jpg'],
  category: 'Test',
  medium: { ka: 'ტესტი', en: 'Test Medium' },
  year: 2024,
  dimensions: { width: 50, height: 70, unit: 'cm' },
  sizeClass: 'medium',
  price: { amount: 10000, currency: 'USD' },
  rarity: 'limited',
  isForSale: true,
  isFeatured: false,
  viewCount: 0,
  slug: 'test-artwork',
};

describe('CartStore', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [], isOpen: false });
  });

  it('adds an item to cart', () => {
    useCartStore.getState().addItem(mockArtwork, 'unframed');
    const items = useCartStore.getState().items;
    expect(items).toHaveLength(1);
    expect(items[0]?.artwork._id).toBe('test-1');
    expect(items[0]?.quantity).toBe(1);
    expect(items[0]?.frame).toBe('unframed');
  });

  it('increments quantity for existing item', () => {
    useCartStore.getState().addItem(mockArtwork, 'unframed');
    useCartStore.getState().addItem(mockArtwork, 'unframed');
    const items = useCartStore.getState().items;
    expect(items).toHaveLength(1);
    expect(items[0]?.quantity).toBe(2);
  });

  it('removes an item from cart', () => {
    useCartStore.getState().addItem(mockArtwork, 'unframed');
    useCartStore.getState().removeItem('test-1');
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('updates quantity', () => {
    useCartStore.getState().addItem(mockArtwork, 'unframed');
    useCartStore.getState().updateQuantity('test-1', 5);
    expect(useCartStore.getState().items[0]?.quantity).toBe(5);
  });

  it('calculates total items', () => {
    useCartStore.getState().addItem(mockArtwork, 'unframed', 3);
    expect(useCartStore.getState().totalItems()).toBe(3);
  });

  it('calculates subtotal correctly', () => {
    useCartStore.getState().addItem(mockArtwork, 'unframed', 2);
    // 10000 cents * 2 = 20000
    expect(useCartStore.getState().subtotal()).toBe(20000);
  });

  it('applies frame price multiplier', () => {
    useCartStore.getState().addItem(mockArtwork, 'black', 1);
    // 10000 * 1.15 = 11500
    expect(useCartStore.getState().items[0]?.totalPrice).toBe(11500);
  });

  it('clears cart', () => {
    useCartStore.getState().addItem(mockArtwork, 'unframed');
    useCartStore.getState().clearCart();
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('toggles cart open state', () => {
    expect(useCartStore.getState().isOpen).toBe(false);
    useCartStore.getState().toggleCart();
    expect(useCartStore.getState().isOpen).toBe(true);
    useCartStore.getState().toggleCart();
    expect(useCartStore.getState().isOpen).toBe(false);
  });
});

describe('AppStore', () => {
  it('toggles theme', () => {
    const initial = useAppStore.getState().isDarkMode;
    useAppStore.getState().toggleTheme();
    expect(useAppStore.getState().isDarkMode).toBe(!initial);
  });

  it('sets language', () => {
    useAppStore.getState().setLanguage('ka');
    expect(useAppStore.getState().language).toBe('ka');
    useAppStore.getState().setLanguage('en');
    expect(useAppStore.getState().language).toBe('en');
  });

  it('sets currency', () => {
    useAppStore.getState().setCurrency('GEL');
    expect(useAppStore.getState().currency).toBe('GEL');
    useAppStore.getState().setCurrency('USD');
    expect(useAppStore.getState().currency).toBe('USD');
  });
});
