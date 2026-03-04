import { Schema, model } from 'mongoose';
import { BilingualTextSchema } from './shared-schemas';

const SubcategorySchema = new Schema(
  {
    _id: { type: String, required: true },
    name: { type: BilingualTextSchema, required: true },
    slug: { type: String, required: true },
    parentCategoryId: { type: String, required: true },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { versionKey: false },
);

const CategorySchema = new Schema(
  {
    _id: { type: String, required: true },
    name: { type: BilingualTextSchema, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    image: { type: String, default: '' },
    subcategories: [SubcategorySchema],
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: false, versionKey: false },
);

CategorySchema.index({ displayOrder: 1 });

export const CategoryModel = model('Category', CategorySchema);
