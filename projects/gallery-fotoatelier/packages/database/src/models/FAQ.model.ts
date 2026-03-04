import { Schema, model } from 'mongoose';
import { BilingualTextSchema } from './shared-schemas';

const FAQSchema = new Schema(
  {
    _id: { type: String, required: true },
    question: { type: BilingualTextSchema, required: true },
    answer: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    displayOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: false, versionKey: false },
);

export const FAQModel = model('FAQ', FAQSchema);
