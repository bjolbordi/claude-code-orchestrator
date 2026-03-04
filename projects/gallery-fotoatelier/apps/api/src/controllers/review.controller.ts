import { Request, Response } from 'express';
import { ReviewModel } from '@gallery-fotoatelier/database';
import { sendSuccess, sendCreated } from '@gallery-fotoatelier/shared';
import { generateId } from '../utils/slug';
import { logActivity } from '../utils/activity-log';

/** Public: list visible reviews for an artwork */
export async function listReviewsByArtwork(req: Request, res: Response): Promise<void> {
  const reviews = await ReviewModel.find({ artworkId: req.params.artworkId, isHidden: false }).lean();
  sendSuccess(res, reviews);
}

/** Admin: list all reviews */
export async function listAllReviews(_req: Request, res: Response): Promise<void> {
  const reviews = await ReviewModel.find().sort({ createdAt: -1 }).lean();
  sendSuccess(res, reviews);
}

export async function createReview(req: Request, res: Response): Promise<void> {
  const now = new Date().toISOString();
  const review = await ReviewModel.create({
    _id: generateId(),
    ...req.body,
    createdAt: now,
    updatedAt: now,
  });
  await logActivity('Created', 'review', review._id, review.authorName || '');
  sendCreated(res, review.toObject());
}

export async function updateReview(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const review = await ReviewModel.findByIdAndUpdate(
    id,
    { $set: { ...req.body, updatedAt: new Date().toISOString() } },
    { new: true },
  ).lean();
  if (!review) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Review not found' } }); return; }
  await logActivity('Updated', 'review', id, review.authorName || '');
  sendSuccess(res, review);
}

export async function deleteReview(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const review = await ReviewModel.findByIdAndDelete(id).lean();
  if (!review) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Review not found' } }); return; }
  await logActivity('Deleted', 'review', id, review.authorName || '');
  sendSuccess(res, { deleted: true });
}

export async function toggleReviewVisibility(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const review = await ReviewModel.findById(id);
  if (!review) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Review not found' } }); return; }
  review.isHidden = !review.isHidden;
  await review.save();
  await logActivity(review.isHidden ? 'Hidden' : 'Unhidden', 'review', id, review.authorName || '');
  sendSuccess(res, review.toObject());
}
