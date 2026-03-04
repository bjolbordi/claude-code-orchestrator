import { Request, Response } from 'express';
import { ConversationModel } from '@gallery-fotoatelier/database';
import { sendSuccess, sendCreated } from '@gallery-fotoatelier/shared';
import { generateId } from '../utils/slug';
import { logActivity } from '../utils/activity-log';

/** Admin: list all conversations */
export async function listConversations(_req: Request, res: Response): Promise<void> {
  const conversations = await ConversationModel.find().sort({ lastMessageAt: -1 }).lean();
  sendSuccess(res, conversations);
}

/** Public: create conversation (contact form) */
export async function createConversation(req: Request, res: Response): Promise<void> {
  const now = new Date().toISOString();
  const convId = generateId();
  const firstMessage = req.body.messages?.[0]
    ? { ...req.body.messages[0], _id: generateId(), conversationId: convId, createdAt: now }
    : undefined;
  const conversation = await ConversationModel.create({
    _id: convId,
    ...req.body,
    messages: firstMessage ? [firstMessage] : [],
    lastMessageAt: now,
    createdAt: now,
  });
  await logActivity('Created', 'conversation', convId, req.body.subject || '');
  sendCreated(res, conversation.toObject());
}

/** Add message to conversation */
export async function addMessage(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const now = new Date().toISOString();
  const message = {
    _id: generateId(),
    conversationId: id,
    ...req.body,
    createdAt: now,
  };
  const conversation = await ConversationModel.findByIdAndUpdate(
    id,
    { $push: { messages: message }, $set: { lastMessageAt: now } },
    { new: true },
  ).lean();
  if (!conversation) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Conversation not found' } }); return; }
  await logActivity('Message added', 'conversation', id, conversation.subject || '');
  sendSuccess(res, conversation);
}

/** Admin: mark conversation resolved */
export async function resolveConversation(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const conversation = await ConversationModel.findByIdAndUpdate(id, { $set: { status: 'resolved' } }, { new: true }).lean();
  if (!conversation) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Conversation not found' } }); return; }
  sendSuccess(res, conversation);
}

/** Admin: reopen conversation */
export async function reopenConversation(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const conversation = await ConversationModel.findByIdAndUpdate(id, { $set: { status: 'open' } }, { new: true }).lean();
  if (!conversation) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Conversation not found' } }); return; }
  sendSuccess(res, conversation);
}

/** Admin: mark messages as read */
export async function markRead(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const conversation = await ConversationModel.findByIdAndUpdate(
    id,
    { $set: { 'messages.$[].read': true } },
    { new: true },
  ).lean();
  if (!conversation) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Conversation not found' } }); return; }
  sendSuccess(res, conversation);
}
