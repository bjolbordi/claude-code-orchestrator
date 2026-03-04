import { Request, Response } from 'express';
import { SubscriberModel } from '@gallery-fotoatelier/database';
import { sendSuccess, sendCreated } from '@gallery-fotoatelier/shared';
import { generateId } from '../utils/slug';
import { logActivity } from '../utils/activity-log';

/** Admin: list all subscribers */
export async function listSubscribers(_req: Request, res: Response): Promise<void> {
  const subscribers = await SubscriberModel.find().sort({ subscribedAt: -1 }).lean();
  sendSuccess(res, subscribers);
}

/** Public: subscribe to newsletter */
export async function addSubscriber(req: Request, res: Response): Promise<void> {
  const email = (req.body.email || '').toLowerCase().trim();
  if (!email) { res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Email is required' } }); return; }

  const existing = await SubscriberModel.findOne({ email }).lean();
  if (existing) { res.status(409).json({ success: false, error: { code: 'CONFLICT', message: 'Already subscribed' } }); return; }

  const subscriber = await SubscriberModel.create({
    _id: generateId(),
    email,
    subscribedAt: new Date().toISOString(),
  });
  await logActivity('Subscribed', 'subscriber', subscriber._id, email);
  sendCreated(res, subscriber.toObject());
}

/** Admin: remove subscriber */
export async function removeSubscriber(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const subscriber = await SubscriberModel.findByIdAndDelete(id).lean();
  if (!subscriber) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Subscriber not found' } }); return; }
  await logActivity('Unsubscribed', 'subscriber', id, subscriber.email || '');
  sendSuccess(res, { deleted: true });
}
