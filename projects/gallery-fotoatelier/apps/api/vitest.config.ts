/// <reference types="vitest" />
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    // Globals so you don't need to import describe/it/expect everywhere
    globals: true,

    // Environment — use 'node' for backend
    environment: 'node',

    // Timeout per test — generous for integration tests
    testTimeout: 30_000,
    hookTimeout: 30_000,

    // Setup file — runs before all tests
    setupFiles: ['./src/__tests__/setup.ts'],

    // Test file patterns
    include: [
      'src/**/*.test.ts',
      'src/**/*.spec.ts',
    ],

    // Coverage configuration — enforce minimums
    coverage: {
      provider: 'v8',
      reporter: ['text', 'text-summary', 'html', 'json', 'lcov'],
      reportsDirectory: './coverage',

      // Files to measure coverage for
      include: [
        'src/services/**/*.ts',
        'src/controllers/**/*.ts',
        'src/middleware/**/*.ts',
      ],

      // Files to exclude from coverage
      exclude: [
        'src/__tests__/**',
        'src/**/*.test.ts',
        'src/**/*.spec.ts',
        'src/config/**',
        'src/server.ts',
        'src/app.ts',
      ],

      // ENFORCE minimums — build fails if below these
      thresholds: {
        statements: 80,
        branches: 75,
        functions: 80,
        lines: 80,
      },
    },

    // Pool settings for parallel execution
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: true, // Use single fork for MongoDB Memory Server
      },
    },

    // Reporter for CI/local
    reporters: process.env.CI
      ? ['verbose', 'json']
      : ['verbose'],

    // Path aliases matching tsconfig
    alias: {
      '@/': path.resolve(__dirname, './src/'),
    },
  },
});
