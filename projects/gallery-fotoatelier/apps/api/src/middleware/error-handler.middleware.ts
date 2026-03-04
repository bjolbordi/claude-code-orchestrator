/**
 * Global Error Handler Middleware — COPY TO EVERY PROJECT
 *
 * Catches all errors thrown in route handlers.
 * Returns consistent error response format.
 * Logs errors with Pino.
 * Never leaks stack traces in production.
 */

import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '@gallery-fotoatelier/shared';
// import { logger } from '../logger/logger.template';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  // --- Handle our custom AppError ---
  if (err instanceof AppError) {
    // Log warning for client errors, error for server errors
    if (err.statusCode >= 500) {
      // logger.error({ err, requestId: req.id }, err.message);
      console.error(`[ERROR] ${err.code}: ${err.message}`);
    } else {
      // logger.warn({ err, requestId: req.id }, err.message);
    }

    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
    return;
  }

  // --- Handle Zod validation errors ---
  if (err instanceof ZodError) {
    const details = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));

    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid input',
        details,
      },
    });
    return;
  }

  // --- Handle Mongoose validation errors ---
  if (err.name === 'ValidationError') {
    const mongooseErr = err as unknown as { errors: Record<string, { message: string }> };
    const details = Object.entries(mongooseErr.errors).map(([field, e]) => ({
      field,
      message: e.message,
    }));

    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid input',
        details,
      },
    });
    return;
  }

  // --- Handle MongoDB duplicate key error ---
  if (err.name === 'MongoServerError' && (err as { code?: number }).code === 11000) {
    const mongoErr = err as { keyPattern?: Record<string, unknown> };
    const field = mongoErr.keyPattern ? Object.keys(mongoErr.keyPattern)[0] : 'unknown';

    res.status(409).json({
      success: false,
      error: {
        code: 'CONFLICT',
        message: `Duplicate value for ${field}`,
      },
    });
    return;
  }

  // --- Handle JWT errors ---
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Invalid token',
      },
    });
    return;
  }

  if (err.name === 'TokenExpiredError') {
    res.status(401).json({
      success: false,
      error: {
        code: 'TOKEN_EXPIRED',
        message: 'Token has expired',
      },
    });
    return;
  }

  // --- Unknown errors — never leak details in production ---
  // logger.error({ err, requestId: req.id }, 'Unhandled error');
  console.error(`[UNHANDLED ERROR]`, err);

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: process.env.NODE_ENV === 'production'
        ? 'An unexpected error occurred'
        : err.message,
    },
  });
}
