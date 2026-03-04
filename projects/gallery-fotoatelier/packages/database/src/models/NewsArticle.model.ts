import { Schema, model } from 'mongoose';
import { BilingualTextSchema } from './shared-schemas';

const NewsArticleSchema = new Schema(
  {
    _id: { type: String, required: true },
    title: { type: BilingualTextSchema, required: true },
    excerpt: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    content: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    coverImage: { type: String, default: '' },
    publishedAt: { type: String, default: '' },
    isPublished: { type: Boolean, default: false },
    slug: { type: String, required: true, unique: true },
  },
  { timestamps: false, versionKey: false },
);

export const NewsArticleModel = model('NewsArticle', NewsArticleSchema);
