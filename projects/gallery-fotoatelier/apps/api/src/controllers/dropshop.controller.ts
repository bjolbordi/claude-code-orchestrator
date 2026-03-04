import { Request, Response } from 'express';
import { DropshopCollectionModel, ArtistModel } from '@gallery-fotoatelier/database';
import { sendSuccess, sendCreated } from '@gallery-fotoatelier/shared';
import { generateId, generateSlug, ensureUniqueSlug } from '../utils/slug';
import { logActivity } from '../utils/activity-log';

/** Populate artist field on dropshop collections */
async function populateArtists(collections: Record<string, unknown>[]): Promise<Record<string, unknown>[]> {
  const artistIds = [...new Set(collections.map((c) => c.artist as string).filter(Boolean))];
  const artists = await ArtistModel.find({ _id: { $in: artistIds } }).lean();
  const artistMap = new Map(artists.map((a) => [a._id, a]));
  return collections.map((c) => {
    const artist = artistMap.get(c.artist as string);
    return artist ? { ...c, artist } : c;
  });
}

export async function listDropshop(_req: Request, res: Response): Promise<void> {
  const collections = await DropshopCollectionModel.find({ isActive: true }).lean();
  const populated = await populateArtists(collections as Record<string, unknown>[]);
  sendSuccess(res, populated);
}

export async function getDropshopBySlug(req: Request, res: Response): Promise<void> {
  const collection = await DropshopCollectionModel.findOne({ slug: req.params.slug }).lean();
  if (!collection) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Collection not found' } }); return; }
  const [populated] = await populateArtists([collection as Record<string, unknown>]);
  sendSuccess(res, populated);
}

export async function listAllDropshop(_req: Request, res: Response): Promise<void> {
  const collections = await DropshopCollectionModel.find().lean();
  const populated = await populateArtists(collections as Record<string, unknown>[]);
  sendSuccess(res, populated);
}

export async function createDropshop(req: Request, res: Response): Promise<void> {
  const slug = await ensureUniqueSlug(generateSlug(req.body.title?.en || 'collection'), DropshopCollectionModel);
  // Normalize artist: extract _id if full object was sent
  if (req.body.artist && typeof req.body.artist === 'object') req.body.artist = req.body.artist._id || '';
  const collection = await DropshopCollectionModel.create({ _id: generateId(), ...req.body, slug });
  await logActivity('Created', 'dropshopCollection', collection._id, collection.title?.en || '');
  const [populated] = await populateArtists([collection.toObject() as Record<string, unknown>]);
  sendCreated(res, populated);
}

export async function updateDropshop(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  // Normalize artist: extract _id if full object was sent
  if (req.body.artist && typeof req.body.artist === 'object') req.body.artist = req.body.artist._id || '';
  const collection = await DropshopCollectionModel.findByIdAndUpdate(id, { $set: req.body }, { new: true }).lean();
  if (!collection) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Collection not found' } }); return; }
  await logActivity('Updated', 'dropshopCollection', id, collection.title?.en || '');
  const [populated] = await populateArtists([collection as Record<string, unknown>]);
  sendSuccess(res, populated);
}

export async function deleteDropshop(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const collection = await DropshopCollectionModel.findByIdAndDelete(id).lean();
  if (!collection) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Collection not found' } }); return; }
  await logActivity('Deleted', 'dropshopCollection', id, collection.title?.en || '');
  sendSuccess(res, { deleted: true });
}
