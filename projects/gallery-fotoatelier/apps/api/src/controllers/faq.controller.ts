import { Request, Response } from 'express';
import { FAQModel } from '@gallery-fotoatelier/database';
import { sendSuccess, sendCreated } from '@gallery-fotoatelier/shared';
import { generateId } from '../utils/slug';
import { logActivity } from '../utils/activity-log';

/** Public: only published, sorted by displayOrder */
export async function listFAQ(_req: Request, res: Response): Promise<void> {
  const faqs = await FAQModel.find({ isPublished: true }).sort({ displayOrder: 1 }).lean();
  sendSuccess(res, faqs);
}

/** Admin: all FAQs */
export async function listAllFAQ(_req: Request, res: Response): Promise<void> {
  const faqs = await FAQModel.find().sort({ displayOrder: 1 }).lean();
  sendSuccess(res, faqs);
}

export async function createFAQ(req: Request, res: Response): Promise<void> {
  const faq = await FAQModel.create({ _id: generateId(), ...req.body });
  await logActivity('Created', 'faq', faq._id, faq.question?.en || 'FAQ');
  sendCreated(res, faq.toObject());
}

export async function updateFAQ(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const faq = await FAQModel.findByIdAndUpdate(id, { $set: req.body }, { new: true }).lean();
  if (!faq) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'FAQ not found' } }); return; }
  await logActivity('Updated', 'faq', id, faq.question?.en || 'FAQ');
  sendSuccess(res, faq);
}

export async function deleteFAQ(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const faq = await FAQModel.findByIdAndDelete(id).lean();
  if (!faq) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'FAQ not found' } }); return; }
  await logActivity('Deleted', 'faq', id, faq.question?.en || 'FAQ');
  sendSuccess(res, { deleted: true });
}

export async function reorderFAQ(req: Request, res: Response): Promise<void> {
  const { orderedIds } = req.body;
  if (!Array.isArray(orderedIds)) { res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'orderedIds must be an array' } }); return; }
  const ops = orderedIds.map((id: string, i: number) =>
    FAQModel.updateOne({ _id: id }, { $set: { displayOrder: i } }),
  );
  await Promise.all(ops);
  const faqs = await FAQModel.find().sort({ displayOrder: 1 }).lean();
  sendSuccess(res, faqs);
}
