import { Request, Response } from 'express';
import { ArtworkModel, ArtistModel } from '@gallery-fotoatelier/database';
import { sendSuccess, sendCreated } from '@gallery-fotoatelier/shared';
import { generateId, generateSlug, ensureUniqueSlug } from '../utils/slug';
import { logActivity } from '../utils/activity-log';

/** Populate artist field: replace artist ID string with full artist object */
async function populateArtists(artworks: Record<string, unknown>[]): Promise<Record<string, unknown>[]> {
  const artistIds = [...new Set(artworks.map((a) => a.artist as string).filter(Boolean))];
  const artists = await ArtistModel.find({ _id: { $in: artistIds } }).lean();
  const artistMap = new Map(artists.map((a) => [a._id, a]));
  return artworks.map((aw) => {
    const artist = artistMap.get(aw.artist as string);
    return artist ? { ...aw, artist } : aw;
  });
}

/** Public: list all artworks */
export async function listArtworks(_req: Request, res: Response): Promise<void> {
  const artworks = await ArtworkModel.find().sort({ createdAt: -1 }).lean();
  const populated = await populateArtists(artworks as Record<string, unknown>[]);
  sendSuccess(res, populated);
}

/** Public: get artwork by slug */
export async function getArtworkBySlug(req: Request, res: Response): Promise<void> {
  const artwork = await ArtworkModel.findOne({ slug: req.params.slug }).lean();
  if (!artwork) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Artwork not found' } }); return; }
  const [populated] = await populateArtists([artwork as Record<string, unknown>]);
  sendSuccess(res, populated);
}

/** Admin: list all artworks */
export async function listAllArtworks(_req: Request, res: Response): Promise<void> {
  const artworks = await ArtworkModel.find().sort({ createdAt: -1 }).lean();
  const populated = await populateArtists(artworks as Record<string, unknown>[]);
  sendSuccess(res, populated);
}

/** Normalize artist field: extract _id if full object was sent */
function normalizeArtist(artist: unknown): string {
  if (typeof artist === 'string') return artist;
  if (artist && typeof artist === 'object' && '_id' in artist) return (artist as { _id: string })._id;
  return '';
}

/** Admin: create artwork */
export async function createArtwork(req: Request, res: Response): Promise<void> {
  const slug = await ensureUniqueSlug(generateSlug(req.body.title?.en || 'artwork'), ArtworkModel);
  const artistId = normalizeArtist(req.body.artist);
  const artwork = await ArtworkModel.create({
    _id: generateId(),
    ...req.body,
    artist: artistId,
    slug,
    viewCount: 0,
  });

  // Update artist artwork count
  if (artistId) {
    await ArtistModel.findByIdAndUpdate(artistId, { $inc: { artworkCount: 1 } });
  }

  await logActivity('Created', 'artwork', artwork._id, artwork.title?.en || '');
  const [populated] = await populateArtists([artwork.toObject() as Record<string, unknown>]);
  sendCreated(res, populated);
}

/** Admin: update artwork */
export async function updateArtwork(req: Request, res: Response): Promise<void> {
  const { id } = req.params;

  // Normalize artist field
  if (req.body.artist !== undefined) {
    const newArtistId = normalizeArtist(req.body.artist);
    const old = await ArtworkModel.findById(id).lean();
    if (old) {
      const oldArtistId = old.artist as string;
      if (oldArtistId && newArtistId && oldArtistId !== newArtistId) {
        await ArtistModel.findByIdAndUpdate(oldArtistId, { $inc: { artworkCount: -1 } });
        await ArtistModel.findByIdAndUpdate(newArtistId, { $inc: { artworkCount: 1 } });
      }
    }
    req.body.artist = newArtistId;
  }

  const artwork = await ArtworkModel.findByIdAndUpdate(id, { $set: req.body }, { new: true }).lean();
  if (!artwork) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Artwork not found' } }); return; }
  await logActivity('Updated', 'artwork', id, artwork.title?.en || '');
  const [populated] = await populateArtists([artwork as Record<string, unknown>]);
  sendSuccess(res, populated);
}

/** Admin: delete artwork */
export async function deleteArtwork(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const artwork = await ArtworkModel.findByIdAndDelete(id).lean();
  if (!artwork) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Artwork not found' } }); return; }

  // Decrement artist artwork count
  const artistId = typeof artwork.artist === 'string' ? artwork.artist : (artwork.artist as { _id?: string })?._id;
  if (artistId) {
    await ArtistModel.findByIdAndUpdate(artistId, { $inc: { artworkCount: -1 } });
  }

  await logActivity('Deleted', 'artwork', id, artwork.title?.en || '');
  sendSuccess(res, { deleted: true });
}
