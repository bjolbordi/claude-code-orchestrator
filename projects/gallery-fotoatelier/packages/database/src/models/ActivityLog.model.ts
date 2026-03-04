import { Schema, model } from 'mongoose';

const ActivityLogSchema = new Schema(
  {
    _id: { type: String, required: true },
    action: { type: String, required: true },
    entityType: { type: String, required: true },
    entityId: { type: String, required: true },
    entityLabel: { type: String, default: '' },
    timestamp: { type: String, required: true },
  },
  { timestamps: false, versionKey: false },
);

ActivityLogSchema.index({ timestamp: -1 });

export const ActivityLogModel = model('ActivityLog', ActivityLogSchema);
