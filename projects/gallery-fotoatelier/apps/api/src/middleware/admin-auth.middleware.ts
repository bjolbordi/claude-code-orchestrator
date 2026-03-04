import { Request, Response, NextFunction } from 'express';

export function adminAuth(req: Request, res: Response, next: NextFunction): void {
  const key = req.headers['x-admin-key'] as string | undefined;
  const secret = process.env.ADMIN_SECRET;

  if (!secret) {
    res.status(500).json({
      success: false,
      error: { code: 'CONFIG_ERROR', message: 'ADMIN_SECRET not configured' },
    });
    return;
  }

  if (!key || key !== secret) {
    res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Invalid or missing admin key' },
    });
    return;
  }

  next();
}
