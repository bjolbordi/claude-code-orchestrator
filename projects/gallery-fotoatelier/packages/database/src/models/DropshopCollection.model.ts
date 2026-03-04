import { Schema, model } from 'mongoose';
import { BilingualTextSchema } from './shared-schemas';

const DropshopCollectionSchema = new Schema(
  {
    _id: { type: String, required: true },
    title: { type: BilingualTextSchema, required: true },
    description: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    artist: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    images: [{ type: String }],
    videoUrl: { type: String, default: '' },
    artworkIds: [{ type: String }],
    releaseDate: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    slug: { type: String, required: true, unique: true },
  },
  { timestamps: false, versionKey: false },
);

export const DropshopCollectionModel = model('DropshopCollection', DropshopCollectionSchema);
