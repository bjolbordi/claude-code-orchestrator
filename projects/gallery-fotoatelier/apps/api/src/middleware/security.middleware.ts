/**
 * Security Middleware Stack — APPLY TO EVERY PROJECT
 *
 * Includes: Helmet, CORS, Rate Limiting, Request Size, XSS prevention
 *
 * USAGE:
 *   import { applySecurityMiddleware } from './security.middleware';
 *   applySecurityMiddleware(app);
 */

import express, { Application, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

// ============================================================================
// MAIN — Apply all security middleware at once
// ============================================================================

export function applySecurityMiddleware(app: Application): void {
  // 1. Security headers
  app.use(helmet());

  // 2. CORS
  app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID', 'X-Admin-Key'],
    maxAge: 86400, // 24 hours
  }));

  // 3. Request body size limits
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // 4. General rate limiter
  app.use(createRateLimiter({
    windowMs: 60_000,  // 1 minute
    max: 1000,          // 1000 requests per minute
    name: 'general',
  }));

  // 5. Request ID
  app.use(requestIdMiddleware);
}

// ============================================================================
// RATE LIMITERS
// ============================================================================

interface RateLimitConfig {
  windowMs: number;
  max: number;
  name: string;
}

export function createRateLimiter(config: RateLimitConfig) {
  return rateLimit({
    windowMs: config.windowMs,
    max: config.max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: `Too many requests. Limit: ${config.max} per ${config.windowMs / 1000}s`,
      },
    },
    keyGenerator: (req) => {
      // Use X-Forwarded-For if behind proxy, otherwise remote IP
      return (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim()
        || req.ip
        || 'unknown';
    },
  });
}

/**
 * Pre-built rate limiters for common use cases
 */
export const rateLimiters = {
  /** Auth endpoints: 100 requests per minute */
  auth: createRateLimiter({ windowMs: 60_000, max: 100, name: 'auth' }),

  /** File upload: 10 requests per minute */
  upload: createRateLimiter({ windowMs: 60_000, max: 10, name: 'upload' }),

  /** Search: 200 requests per minute */
  search: createRateLimiter({ windowMs: 60_000, max: 200, name: 'search' }),

  /** Strict: 20 requests per minute (password reset, etc.) */
  strict: createRateLimiter({ windowMs: 60_000, max: 20, name: 'strict' }),
};

// ============================================================================
// REQUEST ID — UUID on every request for tracing
// ============================================================================

function requestIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const requestId = req.headers['x-request-id'] as string
    || crypto.randomUUID();

  req.id = requestId;
  res.setHeader('X-Request-ID', requestId);

  next();
}

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      id?: string;
    }
  }
}
