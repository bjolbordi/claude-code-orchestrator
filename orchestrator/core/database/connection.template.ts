/**
 * MongoDB Connection Template — With retry logic + graceful shutdown
 *
 * USAGE:
 *   import { connectDatabase, disconnectDatabase } from './connection';
 *   await connectDatabase();
 *   // ... app runs ...
 *   await disconnectDatabase(); // on SIGTERM
 */

import mongoose from 'mongoose';
// import { logger } from '../logger/logger.template';

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 5000;

/**
 * Connect to MongoDB with retry logic
 */
export async function connectDatabase(uri?: string): Promise<void> {
  const mongoUri = uri || process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI environment variable is required');
  }

  let retries = 0;

  while (retries < MAX_RETRIES) {
    try {
      await mongoose.connect(mongoUri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        // Recommended for production
        retryWrites: true,
        w: 'majority',
      });

      // logger.info({ uri: mongoUri.replace(/\/\/.*@/, '//<credentials>@') }, 'MongoDB connected');
      console.log('MongoDB connected');

      // Connection event handlers
      mongoose.connection.on('error', (err) => {
        // logger.error({ err }, 'MongoDB connection error');
        console.error('MongoDB connection error:', err.message);
      });

      mongoose.connection.on('disconnected', () => {
        // logger.warn('MongoDB disconnected');
        console.warn('MongoDB disconnected');
      });

      return;
    } catch (err) {
      retries++;
      const errMessage = err instanceof Error ? err.message : 'Unknown error';

      if (retries >= MAX_RETRIES) {
        // logger.error({ err }, `MongoDB connection failed after ${MAX_RETRIES} retries`);
        throw new Error(`MongoDB connection failed after ${MAX_RETRIES} retries: ${errMessage}`);
      }

      // logger.warn(`MongoDB connection attempt ${retries} failed. Retrying in ${RETRY_DELAY_MS}ms...`);
      console.warn(`MongoDB retry ${retries}/${MAX_RETRIES} in ${RETRY_DELAY_MS}ms...`);
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}

/**
 * Disconnect gracefully
 */
export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    // logger.info('MongoDB disconnected gracefully');
    console.log('MongoDB disconnected gracefully');
  }
}

/**
 * Health check — verify connection is alive
 */
export async function checkDatabaseHealth(): Promise<{
  status: 'ok' | 'error';
  latency?: number;
  error?: string;
}> {
  try {
    if (mongoose.connection.readyState !== 1) {
      return { status: 'error', error: 'Not connected' };
    }

    const start = Date.now();
    await mongoose.connection.db?.admin().ping();
    const latency = Date.now() - start;

    return { status: 'ok', latency };
  } catch (err) {
    return {
      status: 'error',
      error: err instanceof Error ? err.message : 'Unknown error',
    };
  }
}

/**
 * Graceful shutdown handler — call this in your server.ts
 *
 * USAGE:
 *   setupGracefulShutdown(server);
 */
export function setupGracefulShutdown(
  server: { close: (cb: () => void) => void }
): void {
  const shutdown = async (signal: string): Promise<void> => {
    // logger.info(`${signal} received. Starting graceful shutdown...`);
    console.log(`${signal} received. Shutting down...`);

    // Stop accepting new connections
    server.close(async () => {
      // Disconnect from database
      await disconnectDatabase();

      // Exit
      process.exit(0);
    });

    // Force exit after 30 seconds
    setTimeout(() => {
      console.error('Forced shutdown after 30s timeout');
      process.exit(1);
    }, 30000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Handle unhandled rejections
  process.on('unhandledRejection', (reason) => {
    // logger.error({ err: reason }, 'Unhandled rejection');
    console.error('Unhandled rejection:', reason);
  });

  // Handle uncaught exceptions
  process.on('uncaughtException', (err) => {
    // logger.fatal({ err }, 'Uncaught exception — shutting down');
    console.error('Uncaught exception:', err);
    process.exit(1);
  });
}
