/**
 * Test Factory Template
 *
 * Factories create test data with sensible defaults.
 * Override only what your test cares about.
 *
 * WHY: Hardcoded test objects break when models change.
 * Factories centralize test data → change once, all tests update.
 *
 * USAGE:
 *   const user = await UserFactory.create();                    // default user
 *   const admin = await UserFactory.create({ role: 'admin' }); // override role
 *   const users = await UserFactory.createMany(5);              // bulk create
 */

import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

// ============================================================================
// BASE FACTORY — extend this for every model
// ============================================================================

type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

interface FactoryConfig<TInput, TOutput> {
  model: mongoose.Model<TOutput>;
  defaults: () => TInput;
  beforeCreate?: (data: TInput) => Promise<TInput> | TInput;
}

function createFactory<TInput extends Record<string, unknown>, TOutput>(
  config: FactoryConfig<TInput, TOutput>
) {
  let counter = 0;

  return {
    /**
     * Build raw data object (NOT saved to DB)
     */
    build(overrides: DeepPartial<TInput> = {}): TInput {
      counter++;
      const defaults = config.defaults();
      return deepMerge(defaults, overrides as Partial<TInput>);
    },

    /**
     * Create and save to database
     */
    async create(overrides: DeepPartial<TInput> = {}): Promise<TOutput> {
      let data = this.build(overrides);
      if (config.beforeCreate) {
        data = await config.beforeCreate(data);
      }
      const doc = await config.model.create(data);
      return doc;
    },

    /**
     * Create multiple documents
     */
    async createMany(
      count: number,
      overrides: DeepPartial<TInput> = {}
    ): Promise<TOutput[]> {
      const docs: TOutput[] = [];
      for (let i = 0; i < count; i++) {
        const doc = await this.create(overrides);
        docs.push(doc);
      }
      return docs;
    },

    /**
     * Reset counter (useful in beforeEach)
     */
    reset(): void {
      counter = 0;
    },

    /**
     * Get current counter value (useful for unique fields)
     */
    getCounter(): number {
      return counter;
    },
  };
}

// ============================================================================
// HELPER — deep merge objects
// ============================================================================
function deepMerge<T extends Record<string, unknown>>(
  target: T,
  source: Partial<T>
): T {
  const result = { ...target };
  for (const key in source) {
    const sourceVal = source[key];
    const targetVal = target[key];
    if (
      sourceVal &&
      typeof sourceVal === 'object' &&
      !Array.isArray(sourceVal) &&
      targetVal &&
      typeof targetVal === 'object' &&
      !Array.isArray(targetVal)
    ) {
      (result as Record<string, unknown>)[key] = deepMerge(
        targetVal as Record<string, unknown>,
        sourceVal as Record<string, unknown>
      );
    } else if (sourceVal !== undefined) {
      (result as Record<string, unknown>)[key] = sourceVal;
    }
  }
  return result;
}

// ============================================================================
// EXAMPLE: User Factory — ADAPT THIS FOR YOUR MODELS
// ============================================================================

/*
import { UserModel, IUser } from '@gallery-fotoatelier/database';

interface UserInput {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  role: 'customer' | 'admin' | 'superadmin';
  isEmailVerified: boolean;
  isActive: boolean;
}

export const UserFactory = createFactory<UserInput, IUser>({
  model: UserModel,
  defaults: () => ({
    email: `user-${Date.now()}-${Math.random().toString(36).slice(2)}@test.com`,
    passwordHash: '',  // set in beforeCreate
    firstName: 'Test',
    lastName: 'User',
    role: 'customer',
    isEmailVerified: true,
    isActive: true,
  }),
  beforeCreate: async (data) => {
    if (!data.passwordHash) {
      data.passwordHash = await bcrypt.hash('TestPass123!', 10);
    }
    return data;
  },
});
*/

// ============================================================================
// EXAMPLE: Authenticated Test Helper
// ============================================================================

/*
import supertest from 'supertest';
import { app } from '../../app';

export async function createAuthenticatedUser(role: string = 'customer') {
  const user = await UserFactory.create({ role });

  // Login to get tokens
  const loginResponse = await supertest(app)
    .post('/api/v1/auth/login')
    .send({ email: user.email, password: 'TestPass123!' });

  return {
    user,
    accessToken: loginResponse.body.data.accessToken,
    refreshToken: loginResponse.body.data.refreshToken,
  };
}

// Usage in tests:
// const { user, accessToken } = await createAuthenticatedUser('admin');
// const res = await supertest(app)
//   .get('/api/v1/admin/dashboard')
//   .set('Authorization', `Bearer ${accessToken}`);
*/

export { createFactory, deepMerge };
export type { DeepPartial, FactoryConfig };
