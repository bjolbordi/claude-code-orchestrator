import { Schema, model } from 'mongoose';
import { BilingualTextSchema, DimensionsSchema } from './shared-schemas';

const SizeVariantSchema = new Schema(
  {
    _id: { type: String, required: true },
    label: { type: BilingualTextSchema, required: true },
    dimensions: { type: DimensionsSchema },
    priceCents: { type: Number, default: 0 },
  },
  { versionKey: false },
);

const ArtworkSchema = new Schema(
  {
    _id: { type: String, required: true },
    title: { type: BilingualTextSchema, required: true },
    artist: { type: String, default: '' },
    description: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    images: [{ type: String }],
    category: { type: String, default: '' },
    categoryId: { type: String, default: '' },
    subcategoryId: { type: String, default: '' },
    medium: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    year: { type: Number, default: new Date().getFullYear() },
    dimensions: { type: DimensionsSchema, default: () => ({ width: 0, height: 0, unit: 'cm' }) },
    sizeClass: { type: String, enum: ['small', 'medium', 'large'], default: 'medium' },
    price: {
      type: new Schema({ amount: { type: Number, default: 0 }, currency: { type: String, default: 'USD' } }, { _id: false }),
      default: () => ({ amount: 0, currency: 'USD' }),
    },
    gelPrice: {
      type: new Schema({ amount: { type: Number, default: 0 }, currency: { type: String, default: 'GEL' } }, { _id: false }),
      default: undefined,
    },
    rarity: { type: String, enum: ['unique', 'limited', 'open', 'unknown'], default: 'unique' },
    edition: {
      type: new Schema({ current: Number, total: Number }, { _id: false }),
      default: undefined,
    },
    sizeVariants: [SizeVariantSchema],
    isForSale: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    viewCount: { type: Number, default: 0 },
    slug: { type: String, required: true, unique: true },
    videoUrl: { type: String, default: '' },
  },
  { timestamps: true, versionKey: false },
);

ArtworkSchema.index({ artist: 1 });
ArtworkSchema.index({ categoryId: 1 });
ArtworkSchema.index({ isForSale: 1 });
ArtworkSchema.index({ isFeatured: 1 });

export const ArtworkModel = model('Artwork', ArtworkSchema);
