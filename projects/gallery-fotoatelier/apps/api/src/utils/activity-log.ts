import { ActivityLogModel } from '@gallery-fotoatelier/database';
import { generateId } from './slug';

export async function logActivity(
  action: string,
  entityType: string,
  entityId: string | undefined,
  entityLabel: string | undefined,
): Promise<void> {
  await ActivityLogModel.create({
    _id: generateId(),
    action,
    entityType,
    entityId,
    entityLabel,
    timestamp: new Date().toISOString(),
  });
}
