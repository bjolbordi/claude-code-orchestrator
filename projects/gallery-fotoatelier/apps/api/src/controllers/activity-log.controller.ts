import { Request, Response } from 'express';
import { ActivityLogModel } from '@gallery-fotoatelier/database';
import { sendSuccess } from '@gallery-fotoatelier/shared';

/** Admin: get recent activity log entries */
export async function getActivityLog(_req: Request, res: Response): Promise<void> {
  const entries = await ActivityLogModel.find().sort({ timestamp: -1 }).limit(200).lean();
  sendSuccess(res, entries);
}
