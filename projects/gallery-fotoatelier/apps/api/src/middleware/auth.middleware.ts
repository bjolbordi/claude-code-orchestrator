/**
 * Auth Middleware Template — JWT verification + RBAC
 *
 * USAGE:
 *   router.get('/me', authenticate, controller.getProfile);
 *   router.delete('/users/:id', authenticate, authorize('admin', 'superadmin'), controller.delete);
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
// import { UnauthorizedError, ForbiddenError } from '../errors/app-error.template';

// ============================================================================
// TYPES — Customize per project
// ============================================================================

interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

// ============================================================================
// AUTHENTICATE — Verify JWT token exists and is valid
// ============================================================================

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Get token from header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      },
    });
    return;
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      },
    });
    return;
  }

  try {
    // Verify token
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('JWT_SECRET not configured');
    }

    const payload = jwt.verify(token, jwtSecret) as JwtPayload;

    // Attach user to request
    req.user = payload;

    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        success: false,
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Token has expired',
        },
      });
      return;
    }

    res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Invalid token',
      },
    });
  }
}

// ============================================================================
// AUTHORIZE — Check user role
// ============================================================================

export function authorize(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        },
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Insufficient permissions',
        },
      });
      return;
    }

    next();
  };
}

// ============================================================================
// OPTIONAL AUTH — Attach user if token exists, but don't require it
// ============================================================================

export function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return next();
  }

  try {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      return next();
    }

    const payload = jwt.verify(token, jwtSecret) as JwtPayload;
    req.user = payload;
  } catch {
    // Token invalid — continue without user
  }

  next();
}
