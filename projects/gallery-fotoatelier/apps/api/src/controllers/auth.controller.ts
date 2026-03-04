import { Request, Response } from 'express';
import { sendEmail } from '../config/email';
import { passwordResetEmail } from '../templates/password-reset';

export async function sendResetEmail(req: Request, res: Response): Promise<void> {
  const { email, resetUrl, userName } = req.body;

  if (!email || typeof email !== 'string') {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Email is required' },
    });
    return;
  }

  if (!resetUrl || typeof resetUrl !== 'string') {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Reset URL is required' },
    });
    return;
  }

  // Generate email content
  const displayName = userName || 'there';
  const { subject, html, text } = passwordResetEmail({
    userName: displayName,
    resetUrl,
    expiresIn: '1 hour',
  });

  // Send email (fire and forget — always return success for security)
  await sendEmail({ to: email, subject, html, text });

  // Always return success to not leak whether the email exists
  res.json({ success: true, message: 'If an account exists with this email, a reset link has been sent.' });
}
