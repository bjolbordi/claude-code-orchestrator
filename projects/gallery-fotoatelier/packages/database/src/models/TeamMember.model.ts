import { Schema, model } from 'mongoose';
import { BilingualTextSchema } from './shared-schemas';

const TeamMemberSchema = new Schema(
  {
    _id: { type: String, required: true },
    name: { type: BilingualTextSchema, required: true },
    role: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    bio: { type: BilingualTextSchema, default: () => ({ ka: '', en: '' }) },
    photo: { type: String, default: '' },
    order: { type: Number, default: 0 },
  },
  { timestamps: false, versionKey: false },
);

TeamMemberSchema.index({ order: 1 });

export const TeamMemberModel = model('TeamMember', TeamMemberSchema);
