import { Schema, model } from 'mongoose';

const ReviewSchema = new Schema(
  {
    _id: { type: String, required: true },
    artworkId: { type: String, required: true },
    userId: { type: String, default: '' },
    authorName: { type: String, default: '' },
    rating: { type: Number, default: 5 },
    comment: { type: String, default: '' },
    isHidden: { type: Boolean, default: false },
    createdAt: { type: String, default: '' },
    updatedAt: { type: String, default: '' },
  },
  { timestamps: false, versionKey: false },
);

ReviewSchema.index({ artworkId: 1 });

export const ReviewModel = model('Review', ReviewSchema);
