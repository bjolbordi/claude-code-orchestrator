import { Schema, model } from 'mongoose';

const SubscriberSchema = new Schema(
  {
    _id: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    subscribedAt: { type: String, default: '' },
  },
  { timestamps: false, versionKey: false },
);

export const SubscriberModel = model('Subscriber', SubscriberSchema);
