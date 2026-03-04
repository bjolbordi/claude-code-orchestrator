import { Request, Response } from 'express';
import { ArtistModel } from '@gallery-fotoatelier/database';
import { sendSuccess, sendCreated } from '@gallery-fotoatelier/shared';
import { generateId, generateSlug, ensureUniqueSlug } from '../utils/slug';
import { logActivity } from '../utils/activity-log';

/** Public: list active artists */
export async function listArtists(_req: Request, res: Response): Promise<void> {
  const artists = await ArtistModel.find({ isActive: true }).lean();
  sendSuccess(res, artists);
}

/** Admin: list all artists */
export async function listAllArtists(_req: Request, res: Response): Promise<void> {
  const artists = await ArtistModel.find().lean();
  sendSuccess(res, artists);
}

/** Admin: create artist */
export async function createArtist(req: Request, res: Response): Promise<void> {
  const slug = await ensureUniqueSlug(generateSlug(req.body.name?.en || 'artist'), ArtistModel);
  const artist = await ArtistModel.create({
    _id: generateId(),
    ...req.body,
    slug,
    artworkCount: 0,
  });
  await logActivity('Created', 'artist', artist._id, artist.name?.en || '');
  sendCreated(res, artist.toObject());
}

/** Admin: update artist */
export async function updateArtist(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const artist = await ArtistModel.findByIdAndUpdate(id, { $set: req.body }, { new: true }).lean();
  if (!artist) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Artist not found' } }); return; }
  await logActivity('Updated', 'artist', id, artist.name?.en || '');
  sendSuccess(res, artist);
}

/** Admin: delete artist */
export async function deleteArtist(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const artist = await ArtistModel.findByIdAndDelete(id).lean();
  if (!artist) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Artist not found' } }); return; }
  await logActivity('Deleted', 'artist', id, artist.name?.en || '');
  sendSuccess(res, { deleted: true });
}
