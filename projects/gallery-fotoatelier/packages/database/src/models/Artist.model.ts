import { Schema, model } from 'mongoose';
import { BilingualTextSchema } from './shared-schemas';

const ArtistSchema = new Schema(
  {
    _id: { type: String, required: true },
    name: { type: BilingualTextSchema, required: true },
    bio: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    portrait: { type: String, default: '' },
    slug: { type: String, required: true, unique: true },
    artworkCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: false, versionKey: false },
);

ArtistSchema.index({ isActive: 1 });

export const ArtistModel = model('Artist', ArtistSchema);
