import { Request, Response } from 'express';
import { NewsArticleModel } from '@gallery-fotoatelier/database';
import { sendSuccess, sendCreated } from '@gallery-fotoatelier/shared';
import { generateId, generateSlug, ensureUniqueSlug } from '../utils/slug';
import { logActivity } from '../utils/activity-log';

export async function listNews(_req: Request, res: Response): Promise<void> {
  const articles = await NewsArticleModel.find({ isPublished: true }).sort({ publishedAt: -1 }).lean();
  sendSuccess(res, articles);
}

export async function getNewsBySlug(req: Request, res: Response): Promise<void> {
  const article = await NewsArticleModel.findOne({ slug: req.params.slug }).lean();
  if (!article) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Article not found' } }); return; }
  sendSuccess(res, article);
}

export async function listAllNews(_req: Request, res: Response): Promise<void> {
  const articles = await NewsArticleModel.find().sort({ publishedAt: -1 }).lean();
  sendSuccess(res, articles);
}

export async function createNews(req: Request, res: Response): Promise<void> {
  const slug = await ensureUniqueSlug(generateSlug(req.body.title?.en || 'article'), NewsArticleModel);
  const article = await NewsArticleModel.create({ _id: generateId(), ...req.body, slug });
  await logActivity('Created', 'newsArticle', article._id, article.title?.en || '');
  sendCreated(res, article.toObject());
}

export async function updateNews(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const article = await NewsArticleModel.findByIdAndUpdate(id, { $set: req.body }, { new: true }).lean();
  if (!article) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Article not found' } }); return; }
  await logActivity('Updated', 'newsArticle', id, article.title?.en || '');
  sendSuccess(res, article);
}

export async function deleteNews(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const article = await NewsArticleModel.findByIdAndDelete(id).lean();
  if (!article) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Article not found' } }); return; }
  await logActivity('Deleted', 'newsArticle', id, article.title?.en || '');
  sendSuccess(res, { deleted: true });
}
