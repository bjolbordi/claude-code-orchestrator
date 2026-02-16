/**
 * Test Setup — MongoDB Memory Server + Redis Mock + Cleanup
 *
 * This file runs before all tests. It:
 * 1. Starts an in-memory MongoDB instance (isolated, fast, no real DB needed)
 * 2. Connects Mongoose
 * 3. Cleans all collections between tests
 * 4. Tears down after all tests complete
 *
 * USAGE: Referenced in vitest.config.ts → setupFiles
 */

import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest';

let mongoServer: MongoMemoryServer;

/**
 * Before ALL tests — start MongoDB and connect
 */
beforeAll(async () => {
  // Start in-memory MongoDB
  mongoServer = await MongoMemoryServer.create({
    instance: {
      dbName: 'test',
    },
  });

  const mongoUri = mongoServer.getUri();

  // Connect Mongoose
  await mongoose.connect(mongoUri, {
    // Recommended settings for test environment
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });
});

/**
 * Before EACH test — clean all collections
 * This ensures test isolation — no test depends on another's data
 */
beforeEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    if (collection) {
      await collection.deleteMany({});
    }
  }
});

/**
 * After EACH test — clear any mocks
 */
afterEach(() => {
  vi.restoreAllMocks();
});

/**
 * After ALL tests — disconnect and stop MongoDB
 */
afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
});
