/**
 * Playwright Config Template — E2E + Visual + API Testing
 *
 * Covers:
 * - Browser E2E tests (Chrome, Firefox, Safari, Mobile)
 * - Visual regression (screenshot comparison)
 * - API flow tests (no browser needed)
 * - Accessibility checks
 */

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // Test directory
  testDir: './tests',

  // Max time for each test
  timeout: 60_000,

  // Assertion timeout
  expect: {
    timeout: 10_000,
    // Visual comparison settings
    toHaveScreenshot: {
      maxDiffPixels: 100,         // Allow small rendering differences
      threshold: 0.2,              // Pixel comparison threshold
    },
  },

  // Fail fast in CI, retry in dev
  retries: process.env.CI ? 2 : 0,

  // Parallel execution
  workers: process.env.CI ? 1 : undefined,

  // Reporter
  reporter: process.env.CI
    ? [['html', { open: 'never' }], ['json', { outputFile: 'test-results.json' }]]
    : [['html', { open: 'on-failure' }]],

  // Shared settings for all tests
  use: {
    // Base URL — your frontend dev server
    baseURL: process.env.BASE_URL || 'http://localhost:5173',

    // Collect trace on failure for debugging
    trace: 'on-first-retry',

    // Screenshot on failure
    screenshot: 'only-on-failure',

    // Video on failure
    video: 'on-first-retry',

    // Default navigation timeout
    navigationTimeout: 30_000,

    // Timezone
    timezoneId: 'UTC',
  },

  // Browser matrix — test across all major browsers
  projects: [
    // Desktop browsers
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    // Mobile browsers
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 14'] },
    },

    // Tablet
    {
      name: 'tablet',
      use: { ...devices['iPad (gen 7)'] },
    },

    // API-only tests (no browser)
    {
      name: 'api',
      testMatch: /.*\.api\.spec\.ts/,
      use: {
        baseURL: process.env.API_URL || 'http://localhost:3000/api/v1',
      },
    },
  ],

  // Start dev servers before tests
  webServer: [
    {
      command: 'pnpm --filter @gallery-fotoatelier/web dev',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
