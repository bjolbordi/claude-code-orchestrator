import { Schema, model } from 'mongoose';
import { BilingualTextSchema } from './shared-schemas';

const ExhibitionArtistSchema = new Schema(
  {
    _id: { type: String, required: true },
    name: { type: BilingualTextSchema },
    bio: { type: BilingualTextSchema },
    portrait: { type: String, default: '' },
    slug: { type: String, default: '' },
    artworkCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { versionKey: false },
);

const ExhibitionSchema = new Schema(
  {
    _id: { type: String, required: true },
    title: { type: BilingualTextSchema, required: true },
    excerpt: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    description: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    aboutArtist: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    poster: { type: String, default: '' },
    images: [{ type: String }],
    startDate: { type: String, default: '' },
    endDate: { type: String, default: '' },
    location: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    artists: [ExhibitionArtistSchema],
    isCurrent: { type: Boolean, default: false },
    slug: { type: String, required: true, unique: true },
  },
  { timestamps: false, versionKey: false },
);

export const ExhibitionModel = model('Exhibition', ExhibitionSchema);
