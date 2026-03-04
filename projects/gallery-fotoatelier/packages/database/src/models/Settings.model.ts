import { Schema, model } from 'mongoose';
import { BilingualTextSchema } from './shared-schemas';

const SettingsSchema = new Schema(
  {
    _id: { type: String, default: 'site-settings' },
    galleryName: { type: BilingualTextSchema, default: () => ({ ka: 'Gallery Fotoatelier', en: 'Gallery Fotoatelier' }) },
    galleryDescription: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    socialLinks: {
      type: new Schema(
        {
          instagram: { type: String, default: '' },
          facebook: { type: String, default: '' },
          behance: { type: String, default: '' },
          pinterest: { type: String, default: '' },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    footerText: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    shippingThreshold: { type: Number, default: 50000 },
    taxPercentage: { type: Number, default: 18 },
    frameMultipliers: {
      type: new Schema(
        {
          black: { type: Number, default: 1.15 },
          white: { type: Number, default: 1.15 },
          custom: { type: Number, default: 1.0 },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    heroContent: {
      type: new Schema(
        {
          title: { type: String, default: 'FOTOATELIER' },
          subtitle: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    shareButtons: {
      type: new Schema(
        {
          facebook: { type: Boolean, default: true },
          twitter: { type: Boolean, default: true },
          pinterest: { type: Boolean, default: true },
          whatsapp: { type: Boolean, default: true },
          telegram: { type: Boolean, default: true },
          copyLink: { type: Boolean, default: true },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    shopSettings: {
      type: Schema.Types.Mixed,
      default: () => ({
        visibleFilters: { category: true, size: true, rarity: true, priceRange: true },
        defaultSort: 'recommended',
        defaultGridColumns: 3,
      }),
    },
  },
  { timestamps: false, versionKey: false },
);

export const SettingsModel = model('Settings', SettingsSchema);
