import { Request, Response } from 'express';
import { ExhibitionModel } from '@gallery-fotoatelier/database';
import { sendSuccess, sendCreated } from '@gallery-fotoatelier/shared';
import { generateId, generateSlug, ensureUniqueSlug } from '../utils/slug';
import { logActivity } from '../utils/activity-log';

export async function listExhibitions(_req: Request, res: Response): Promise<void> {
  const exhibitions = await ExhibitionModel.find().lean();
  sendSuccess(res, exhibitions);
}

export async function getExhibitionBySlug(req: Request, res: Response): Promise<void> {
  const exhibition = await ExhibitionModel.findOne({ slug: req.params.slug }).lean();
  if (!exhibition) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Exhibition not found' } }); return; }
  sendSuccess(res, exhibition);
}

export async function listAllExhibitions(_req: Request, res: Response): Promise<void> {
  const exhibitions = await ExhibitionModel.find().lean();
  sendSuccess(res, exhibitions);
}

export async function createExhibition(req: Request, res: Response): Promise<void> {
  const slug = await ensureUniqueSlug(generateSlug(req.body.title?.en || 'exhibition'), ExhibitionModel);
  const exhibition = await ExhibitionModel.create({ _id: generateId(), ...req.body, slug });
  await logActivity('Created', 'exhibition', exhibition._id, exhibition.title?.en || '');
  sendCreated(res, exhibition.toObject());
}

export async function updateExhibition(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const exhibition = await ExhibitionModel.findByIdAndUpdate(id, { $set: req.body }, { new: true }).lean();
  if (!exhibition) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Exhibition not found' } }); return; }
  await logActivity('Updated', 'exhibition', id, exhibition.title?.en || '');
  sendSuccess(res, exhibition);
}

export async function deleteExhibition(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const exhibition = await ExhibitionModel.findByIdAndDelete(id).lean();
  if (!exhibition) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Exhibition not found' } }); return; }
  await logActivity('Deleted', 'exhibition', id, exhibition.title?.en || '');
  sendSuccess(res, { deleted: true });
}
