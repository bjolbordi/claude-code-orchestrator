import { Request, Response } from 'express';
import { SettingsModel } from '@gallery-fotoatelier/database';
import { sendSuccess } from '@gallery-fotoatelier/shared';

const SETTINGS_ID = 'site-settings';

/** Get site settings (create default if not exists) */
export async function getSettings(_req: Request, res: Response): Promise<void> {
  const settings = await SettingsModel.findById(SETTINGS_ID).lean();
  if (!settings) {
    const created = await SettingsModel.create({ _id: SETTINGS_ID });
    sendSuccess(res, created.toObject());
    return;
  }
  sendSuccess(res, settings);
}

/** Update site settings (deep merge) */
export async function updateSettings(req: Request, res: Response): Promise<void> {
  const settings = await SettingsModel.findByIdAndUpdate(
    SETTINGS_ID,
    { $set: flattenObject(req.body) },
    { new: true, upsert: true },
  ).lean();
  sendSuccess(res, settings);
}

/** Flatten nested object for $set to work with deep merge */
function flattenObject(obj: Record<string, unknown>, prefix = ''): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
      Object.assign(result, flattenObject(value as Record<string, unknown>, fullKey));
    } else {
      result[fullKey] = value;
    }
  }
  return result;
}
