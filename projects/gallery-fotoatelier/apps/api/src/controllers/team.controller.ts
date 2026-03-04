import { Request, Response } from 'express';
import { TeamMemberModel } from '@gallery-fotoatelier/database';
import { sendSuccess, sendCreated } from '@gallery-fotoatelier/shared';
import { generateId } from '../utils/slug';
import { logActivity } from '../utils/activity-log';

export async function listTeam(_req: Request, res: Response): Promise<void> {
  const members = await TeamMemberModel.find().sort({ order: 1 }).lean();
  sendSuccess(res, members);
}

export async function createTeamMember(req: Request, res: Response): Promise<void> {
  const member = await TeamMemberModel.create({ _id: generateId(), ...req.body });
  await logActivity('Created', 'teamMember', member._id, member.name?.en || '');
  sendCreated(res, member.toObject());
}

export async function updateTeamMember(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const member = await TeamMemberModel.findByIdAndUpdate(id, { $set: req.body }, { new: true }).lean();
  if (!member) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Team member not found' } }); return; }
  await logActivity('Updated', 'teamMember', id, member.name?.en || '');
  sendSuccess(res, member);
}

export async function deleteTeamMember(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const member = await TeamMemberModel.findByIdAndDelete(id).lean();
  if (!member) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Team member not found' } }); return; }
  await logActivity('Deleted', 'teamMember', id, member.name?.en || '');
  sendSuccess(res, { deleted: true });
}

export async function reorderTeam(req: Request, res: Response): Promise<void> {
  const { orderedIds } = req.body as { orderedIds: string[] };
  const ops = orderedIds.map((id, i) => TeamMemberModel.findByIdAndUpdate(id, { $set: { order: i } }));
  await Promise.all(ops);
  const members = await TeamMemberModel.find().sort({ order: 1 }).lean();
  sendSuccess(res, members);
}
