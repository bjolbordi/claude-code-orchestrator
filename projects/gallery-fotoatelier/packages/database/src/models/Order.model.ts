import { Schema, model } from 'mongoose';
import { BilingualTextSchema, AddressSchema } from './shared-schemas';

const OrderItemSchema = new Schema(
  {
    artworkId: { type: String, required: true },
    artworkTitle: { type: BilingualTextSchema },
    artworkImage: { type: String, default: '' },
    quantity: { type: Number, default: 1 },
    frame: { type: String, enum: ['unframed', 'black', 'white', 'custom'], default: 'unframed' },
    unitPrice: { type: Number, default: 0 },
    totalPrice: { type: Number, default: 0 },
  },
  { _id: false },
);

const CustomerSchema = new Schema(
  {
    firstName: { type: String, default: '' },
    lastName: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    country: { type: String, default: '' },
    postalCode: { type: String, default: '' },
  },
  { _id: false },
);

const OrderSchema = new Schema(
  {
    _id: { type: String, required: true },
    userId: { type: String, default: '' },
    items: [OrderItemSchema],
    customer: { type: CustomerSchema, default: () => ({}) },
    deliveryMethod: { type: String, enum: ['pickup', 'delivery'], default: 'delivery' },
    shippingAddress: { type: AddressSchema, default: undefined },
    billingAddress: { type: AddressSchema, default: undefined },
    subtotal: { type: Number, default: 0 },
    shipping: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    currency: { type: String, enum: ['USD', 'GEL'], default: 'USD' },
    status: { type: String, enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
    trackingId: { type: String, default: '' },
    trackingUrl: { type: String, default: '' },
    createdAt: { type: String, default: '' },
    updatedAt: { type: String, default: '' },
  },
  { timestamps: false, versionKey: false },
);

OrderSchema.index({ status: 1 });
OrderSchema.index({ createdAt: -1 });

export const OrderModel = model('Order', OrderSchema);
