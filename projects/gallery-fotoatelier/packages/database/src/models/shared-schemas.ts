import { Schema } from 'mongoose';

/** Reusable sub-schema for bilingual text { ka, en } */
export const BilingualTextSchema = new Schema(
  {
    ka: { type: String, default: '' },
    en: { type: String, default: '' },
  },
  { _id: false },
);

/** Reusable sub-schema for dimensions */
export const DimensionsSchema = new Schema(
  {
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    unit: { type: String, enum: ['cm', 'in'], default: 'cm' },
  },
  { _id: false },
);

/** Reusable sub-schema for address */
export const AddressSchema = new Schema(
  {
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    country: { type: String, default: '' },
    postalCode: { type: String, default: '' },
  },
  { _id: false },
);
