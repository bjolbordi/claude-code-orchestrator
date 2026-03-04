import { Request, Response } from 'express';
import { CategoryModel, ArtworkModel } from '@gallery-fotoatelier/database';
import { sendSuccess, sendCreated } from '@gallery-fotoatelier/shared';
import { generateId, generateSlug, ensureUniqueSlug } from '../utils/slug';
import { logActivity } from '../utils/activity-log';

export async function listCategories(_req: Request, res: Response): Promise<void> {
  const categories = await CategoryModel.find({ isActive: true }).sort({ displayOrder: 1 }).lean();
  sendSuccess(res, categories);
}

export async function listAllCategories(_req: Request, res: Response): Promise<void> {
  const categories = await CategoryModel.find().sort({ displayOrder: 1 }).lean();
  sendSuccess(res, categories);
}

export async function createCategory(req: Request, res: Response): Promise<void> {
  const slug = await ensureUniqueSlug(generateSlug(req.body.name?.en || 'category'), CategoryModel);
  const category = await CategoryModel.create({
    _id: generateId(),
    ...req.body,
    slug,
    subcategories: [],
  });
  await logActivity('Created', 'category', category._id, category.name?.en || '');
  sendCreated(res, category.toObject());
}

export async function updateCategory(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const category = await CategoryModel.findByIdAndUpdate(id, { $set: req.body }, { new: true }).lean();
  if (!category) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Category not found' } }); return; }
  await logActivity('Updated', 'category', id, category.name?.en || '');
  sendSuccess(res, category);
}

export async function deleteCategory(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const category = await CategoryModel.findByIdAndDelete(id).lean();
  if (!category) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Category not found' } }); return; }
  // Clear categoryId/subcategoryId from affected artworks
  await ArtworkModel.updateMany({ categoryId: id }, { $set: { categoryId: '', subcategoryId: '' } });
  await logActivity('Deleted', 'category', id, category.name?.en || '');
  sendSuccess(res, { deleted: true });
}

export async function reorderCategories(req: Request, res: Response): Promise<void> {
  const { orderedIds } = req.body as { orderedIds: string[] };
  const ops = orderedIds.map((id, i) => CategoryModel.findByIdAndUpdate(id, { $set: { displayOrder: i } }));
  await Promise.all(ops);
  const categories = await CategoryModel.find().sort({ displayOrder: 1 }).lean();
  sendSuccess(res, categories);
}

// Subcategory CRUD
export async function addSubcategory(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const subSlug = generateSlug(req.body.name?.en || 'subcategory');
  const sub = {
    _id: generateId(),
    ...req.body,
    slug: subSlug,
    parentCategoryId: id,
  };
  const category = await CategoryModel.findByIdAndUpdate(
    id,
    { $push: { subcategories: sub } },
    { new: true },
  ).lean();
  if (!category) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Category not found' } }); return; }
  sendSuccess(res, category);
}

export async function updateSubcategory(req: Request, res: Response): Promise<void> {
  const { id, subId } = req.params;
  const setFields: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(req.body)) {
    setFields[`subcategories.$[elem].${key}`] = value;
  }
  const category = await CategoryModel.findByIdAndUpdate(
    id,
    { $set: setFields },
    { new: true, arrayFilters: [{ 'elem._id': subId }] },
  ).lean();
  if (!category) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Category not found' } }); return; }
  sendSuccess(res, category);
}

export async function deleteSubcategory(req: Request, res: Response): Promise<void> {
  const { id, subId } = req.params;
  const category = await CategoryModel.findByIdAndUpdate(
    id,
    { $pull: { subcategories: { _id: subId } } },
    { new: true },
  ).lean();
  if (!category) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Category not found' } }); return; }
  // Clear subcategoryId from affected artworks
  await ArtworkModel.updateMany({ subcategoryId: subId }, { $set: { subcategoryId: '' } });
  sendSuccess(res, category);
}
