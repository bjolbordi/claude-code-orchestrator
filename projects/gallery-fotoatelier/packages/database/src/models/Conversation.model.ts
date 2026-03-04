import { Schema, model } from 'mongoose';

const MessageSchema = new Schema(
  {
    _id: { type: String, required: true },
    conversationId: { type: String, required: true },
    senderType: { type: String, enum: ['user', 'admin', 'guest'], default: 'guest' },
    senderName: { type: String, default: '' },
    senderEmail: { type: String, default: '' },
    content: { type: String, default: '' },
    read: { type: Boolean, default: false },
    createdAt: { type: String, default: '' },
  },
  { versionKey: false },
);

const ConversationSchema = new Schema(
  {
    _id: { type: String, required: true },
    userId: { type: String, default: '' },
    guestName: { type: String, default: '' },
    guestEmail: { type: String, default: '' },
    subject: { type: String, default: '' },
    messages: [MessageSchema],
    status: { type: String, enum: ['open', 'resolved'], default: 'open' },
    lastMessageAt: { type: String, default: '' },
    createdAt: { type: String, default: '' },
  },
  { timestamps: false, versionKey: false },
);

ConversationSchema.index({ status: 1 });

export const ConversationModel = model('Conversation', ConversationSchema);
