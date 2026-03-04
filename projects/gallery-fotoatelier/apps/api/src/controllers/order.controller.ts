import { Request, Response } from 'express';
import { OrderModel } from '@gallery-fotoatelier/database';
import { sendSuccess, sendCreated } from '@gallery-fotoatelier/shared';
import { generateId } from '../utils/slug';
import { logActivity } from '../utils/activity-log';

/** Admin: list all orders */
export async function listOrders(_req: Request, res: Response): Promise<void> {
  const orders = await OrderModel.find().sort({ createdAt: -1 }).lean();
  sendSuccess(res, orders);
}

/** Public: create order (checkout) */
export async function createOrder(req: Request, res: Response): Promise<void> {
  const now = new Date().toISOString();
  const order = await OrderModel.create({
    _id: generateId(),
    ...req.body,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  });
  await logActivity('Created', 'order', order._id, `Order #${order._id}`);
  sendCreated(res, order.toObject());
}

/** Admin: update order status */
export async function updateOrderStatus(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const { status } = req.body;
  const order = await OrderModel.findByIdAndUpdate(
    id,
    { $set: { status, updatedAt: new Date().toISOString() } },
    { new: true },
  ).lean();
  if (!order) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Order not found' } }); return; }
  await logActivity(`Status → ${status}`, 'order', id, `Order #${id}`);
  sendSuccess(res, order);
}

/** Admin: update order tracking */
export async function updateOrderTracking(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const { trackingId, trackingUrl } = req.body;
  const order = await OrderModel.findByIdAndUpdate(
    id,
    { $set: { trackingId, trackingUrl, updatedAt: new Date().toISOString() } },
    { new: true },
  ).lean();
  if (!order) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Order not found' } }); return; }
  await logActivity('Tracking added', 'order', id, `Order #${id}`);
  sendSuccess(res, order);
}
