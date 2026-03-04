import { Schema, model } from 'mongoose';
import { BilingualTextSchema } from './shared-schemas';

const ArtFairSchema = new Schema(
  {
    _id: { type: String, required: true },
    title: { type: BilingualTextSchema, required: true },
    excerpt: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    description: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    poster: { type: String, default: '' },
    images: [{ type: String }],
    startDate: { type: String, default: '' },
    endDate: { type: String, default: '' },
    location: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    artworks: [{ type: Schema.Types.Mixed }],
    slug: { type: String, required: true, unique: true },
  },
  { timestamps: false, versionKey: false },
);

export const ArtFairModel = model('ArtFair', ArtFairSchema);
