/**
 * Pino Logger Template — Structured JSON logging
 *
 * USAGE:
 *   import { logger } from './logger';
 *   logger.info({ userId: '123' }, 'User logged in');
 *   logger.error({ err }, 'Failed to process payment');
 */

import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug'),

  // Structured format in production, pretty in dev
  transport: process.env.NODE_ENV !== 'production'
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'HH:MM:ss.l',
          ignore: 'pid,hostname',
        },
      }
    : undefined,

  // Base fields on every log entry
  base: {
    service: process.env.APP_NAME || 'api',
    env: process.env.NODE_ENV || 'development',
  },

  // Serializers — control what gets logged
  serializers: {
    // Sanitize request logs — never log auth headers
    req: (req) => ({
      method: req.method,
      url: req.url,
      remoteAddress: req.remoteAddress,
      // Explicitly exclude authorization header
    }),

    // Sanitize error logs
    err: pino.stdSerializers.err,

    // Sanitize response logs
    res: (res) => ({
      statusCode: res.statusCode,
    }),
  },

  // Redact sensitive fields from ALL log output
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'password',
      'passwordHash',
      'refreshToken',
      'accessToken',
      'token',
      'secret',
      'apiKey',
      'creditCard',
      'ssn',
    ],
    censor: '[REDACTED]',
  },
});

/**
 * Express request logger middleware
 */
export function requestLogger() {
  return (req: unknown, res: unknown, next: () => void): void => {
    // Use pino-http in real implementation
    // This is a simplified version
    next();
  };
}

/**
 * Create child logger with context
 *
 * USAGE:
 *   const orderLogger = createChildLogger({ orderId: '123', userId: '456' });
 *   orderLogger.info('Processing order');
 */
export function createChildLogger(context: Record<string, unknown>): pino.Logger {
  return logger.child(context);
}
