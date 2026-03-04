import { Request, Response } from 'express';
import { ArtFairModel } from '@gallery-fotoatelier/database';
import { sendSuccess, sendCreated } from '@gallery-fotoatelier/shared';
import { generateId, generateSlug, ensureUniqueSlug } from '../utils/slug';
import { logActivity } from '../utils/activity-log';

export async function listArtFairs(_req: Request, res: Response): Promise<void> {
  const fairs = await ArtFairModel.find().lean();
  sendSuccess(res, fairs);
}

export async function getArtFairBySlug(req: Request, res: Response): Promise<void> {
  const fair = await ArtFairModel.findOne({ slug: req.params.slug }).lean();
  if (!fair) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Art fair not found' } }); return; }
  sendSuccess(res, fair);
}

export async function listAllArtFairs(_req: Request, res: Response): Promise<void> {
  const fairs = await ArtFairModel.find().lean();
  sendSuccess(res, fairs);
}

export async function createArtFair(req: Request, res: Response): Promise<void> {
  const slug = await ensureUniqueSlug(generateSlug(req.body.title?.en || 'art-fair'), ArtFairModel);
  const fair = await ArtFairModel.create({ _id: generateId(), ...req.body, slug });
  await logActivity('Created', 'artFair', fair._id, fair.title?.en || '');
  sendCreated(res, fair.toObject());
}

export async function updateArtFair(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const fair = await ArtFairModel.findByIdAndUpdate(id, { $set: req.body }, { new: true }).lean();
  if (!fair) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Art fair not found' } }); return; }
  await logActivity('Updated', 'artFair', id, fair.title?.en || '');
  sendSuccess(res, fair);
}

export async function deleteArtFair(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const fair = await ArtFairModel.findByIdAndDelete(id).lean();
  if (!fair) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Art fair not found' } }); return; }
  await logActivity('Deleted', 'artFair', id, fair.title?.en || '');
  sendSuccess(res, { deleted: true });
}
