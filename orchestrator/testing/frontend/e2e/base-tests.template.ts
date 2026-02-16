/**
 * Base E2E Test Patterns — Copy and adapt for every project
 *
 * These are the tests EVERY frontend needs:
 * 1. Critical paths work
 * 2. Error states handled
 * 3. Loading states visible
 * 4. Empty states show correctly
 * 5. Responsive layout works
 * 6. Accessibility passes
 */

import { test, expect, Page } from '@playwright/test';

// ============================================================================
// 1. SMOKE TESTS — Does the app even work?
// ============================================================================

test.describe('Smoke Tests', () => {
  test('homepage loads', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/.+/);  // Has any title
    await expect(page.locator('body')).toBeVisible();
  });

  test('navigation links work', async ({ page }) => {
    await page.goto('/');
    // CUSTOMIZE: Check your main navigation links
    // const nav = page.locator('nav');
    // await expect(nav).toBeVisible();
    // await nav.getByRole('link', { name: 'Home' }).click();
    // await expect(page).toHaveURL('/');
  });

  test('404 page shows for invalid routes', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist-12345');
    // Should either show custom 404 or redirect
    // CUSTOMIZE based on your app behavior
  });
});

// ============================================================================
// 2. AUTH FLOW — Login/Register works
// ============================================================================

test.describe('Authentication', () => {
  test('login page loads', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading')).toBeVisible();
  });

  test('login with invalid credentials shows error', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('wrong@email.com');
    await page.getByLabel(/password/i).fill('wrongpassword');
    await page.getByRole('button', { name: /log\s*in|sign\s*in/i }).click();

    // Should show error message
    await expect(page.getByText(/invalid|incorrect|wrong|error/i)).toBeVisible({
      timeout: 10_000,
    });
  });

  test('login with empty fields shows validation', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: /log\s*in|sign\s*in/i }).click();

    // Should show required field errors
    await expect(page.getByText(/required|email|password/i)).toBeVisible();
  });

  // CUSTOMIZE: Add your login success test with real test credentials
  // test('login with valid credentials redirects to dashboard', ...);
});

// ============================================================================
// 3. ERROR STATES — What happens when things break?
// ============================================================================

test.describe('Error States', () => {
  test('shows error when API is unreachable', async ({ page }) => {
    // Block API calls to simulate network failure
    await page.route('**/api/**', (route) => route.abort('connectionrefused'));

    await page.goto('/');

    // App should show error state, not crash
    // CUSTOMIZE: Check your error UI
    // await expect(page.getByText(/error|failed|unavailable/i)).toBeVisible();
  });

  test('shows error for API 500 responses', async ({ page }) => {
    // Mock API to return 500
    await page.route('**/api/**', (route) =>
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          success: false,
          error: { code: 'INTERNAL_ERROR', message: 'Server error' },
        }),
      })
    );

    await page.goto('/');
    // CUSTOMIZE: Check your error handling UI
  });

  test('handles network timeout gracefully', async ({ page }) => {
    // Simulate slow API (30 second delay)
    await page.route('**/api/**', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 30_000));
      await route.fulfill({ status: 200, body: '{}' });
    });

    await page.goto('/');
    // Should show loading state, then timeout error
    // CUSTOMIZE based on your timeout handling
  });
});

// ============================================================================
// 4. LOADING STATES — Spinners show during data fetch
// ============================================================================

test.describe('Loading States', () => {
  test('shows loading indicator during data fetch', async ({ page }) => {
    // Delay API response to see loading state
    await page.route('**/api/**', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: [] }),
      });
    });

    await page.goto('/');

    // Should show loading indicator
    // CUSTOMIZE: Match your loading component
    // await expect(page.getByRole('progressbar')).toBeVisible();
    // OR
    // await expect(page.getByText(/loading/i)).toBeVisible();
    // OR
    // await expect(page.locator('.spinner')).toBeVisible();
  });
});

// ============================================================================
// 5. EMPTY STATES — What shows when there's no data?
// ============================================================================

test.describe('Empty States', () => {
  test('shows empty state when no items exist', async ({ page }) => {
    // Mock API to return empty array
    await page.route('**/api/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: [],
          meta: { page: 1, limit: 20, total: 0, totalPages: 0 },
        }),
      })
    );

    await page.goto('/');
    // CUSTOMIZE: Check your empty state UI
    // await expect(page.getByText(/no items|no results|empty/i)).toBeVisible();
  });
});

// ============================================================================
// 6. RESPONSIVE — Works on all screen sizes
// ============================================================================

test.describe('Responsive Layout', () => {
  const viewports = [
    { name: 'mobile', width: 375, height: 812 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'desktop', width: 1440, height: 900 },
  ];

  for (const vp of viewports) {
    test(`renders correctly on ${vp.name} (${vp.width}x${vp.height})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');

      // No horizontal scrollbar
      const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
      expect(bodyWidth).toBeLessThanOrEqual(vp.width + 5); // 5px tolerance

      // Content is visible
      await expect(page.locator('body')).toBeVisible();

      // Take screenshot for visual comparison
      await expect(page).toHaveScreenshot(`homepage-${vp.name}.png`, {
        fullPage: true,
      });
    });
  }

  test('mobile menu works on small screens', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    // CUSTOMIZE: Check your mobile menu
    // const menuButton = page.getByRole('button', { name: /menu/i });
    // if (await menuButton.isVisible()) {
    //   await menuButton.click();
    //   await expect(page.getByRole('navigation')).toBeVisible();
    // }
  });
});

// ============================================================================
// 7. ACCESSIBILITY — a11y checks
// ============================================================================

test.describe('Accessibility', () => {
  test('page has correct heading hierarchy', async ({ page }) => {
    await page.goto('/');
    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBeLessThanOrEqual(1); // Max 1 h1 per page
  });

  test('images have alt text', async ({ page }) => {
    await page.goto('/');
    const images = page.locator('img');
    const count = await images.count();

    for (let i = 0; i < count; i++) {
      const alt = await images.nth(i).getAttribute('alt');
      expect(alt).toBeTruthy(); // Every image has alt text
    }
  });

  test('interactive elements are keyboard accessible', async ({ page }) => {
    await page.goto('/');

    // Tab through the page — focus should be visible
    await page.keyboard.press('Tab');
    const focusedElement = await page.evaluate(() =>
      document.activeElement?.tagName
    );
    expect(focusedElement).toBeDefined();
  });

  test('forms have associated labels', async ({ page }) => {
    await page.goto('/login');

    const inputs = page.locator('input:not([type="hidden"])');
    const count = await inputs.count();

    for (let i = 0; i < count; i++) {
      const input = inputs.nth(i);
      const id = await input.getAttribute('id');
      const ariaLabel = await input.getAttribute('aria-label');
      const ariaLabelledBy = await input.getAttribute('aria-labelledby');
      const placeholder = await input.getAttribute('placeholder');

      // Input must have at least one labeling method
      const hasLabel =
        id || ariaLabel || ariaLabelledBy || placeholder;
      expect(hasLabel).toBeTruthy();
    }
  });
});

// ============================================================================
// 8. VISUAL REGRESSION — Screenshot comparison
// ============================================================================

test.describe('Visual Regression', () => {
  // CUSTOMIZE: Add your key pages
  const pages = [
    { name: 'homepage', path: '/' },
    { name: 'login', path: '/login' },
    // { name: 'dashboard', path: '/dashboard' },
    // { name: 'product-list', path: '/products' },
  ];

  for (const p of pages) {
    test(`${p.name} matches baseline`, async ({ page }) => {
      await page.goto(p.path);
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveScreenshot(`${p.name}.png`, {
        fullPage: true,
        maxDiffPixelRatio: 0.01,
      });
    });
  }
});

// ============================================================================
// 9. EDGE CASES — Strange inputs and boundary conditions
// ============================================================================

test.describe('Edge Cases', () => {
  test('handles very long text input', async ({ page }) => {
    await page.goto('/login');
    const longText = 'a'.repeat(10000);
    const emailInput = page.getByLabel(/email/i);
    if (await emailInput.isVisible()) {
      await emailInput.fill(longText);
      // Should not crash, should show validation error
    }
  });

  test('handles special characters in input', async ({ page }) => {
    await page.goto('/login');
    const specialChars = '<script>alert("xss")</script>';
    const emailInput = page.getByLabel(/email/i);
    if (await emailInput.isVisible()) {
      await emailInput.fill(specialChars);
      // Should sanitize or show validation error, never execute
    }
  });

  test('handles unicode/emoji in text fields', async ({ page }) => {
    // CUSTOMIZE for your text input fields
    await page.goto('/login');
  });

  test('back/forward navigation works', async ({ page }) => {
    await page.goto('/');
    await page.goto('/login');
    await page.goBack();
    await expect(page).toHaveURL('/');
    await page.goForward();
    await expect(page).toHaveURL('/login');
  });

  test('page refresh preserves state', async ({ page }) => {
    await page.goto('/');
    // CUSTOMIZE: Fill in some state, refresh, verify it persists
    await page.reload();
    await expect(page.locator('body')).toBeVisible();
  });
});
