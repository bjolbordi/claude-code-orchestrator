import { Router } from 'express';
import { rateLimiters } from '../middleware/security.middleware';
import { sendResetEmail } from '../controllers/auth.controller';

export const authRoutes = Router();

// POST /api/v1/auth/send-reset-email
authRoutes.post('/send-reset-email', rateLimiters.strict, sendResetEmail);
