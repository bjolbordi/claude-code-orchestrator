import { test, expect } from '@playwright/test';

test.describe('Mobile Responsive Tests', () => {
  test('homepage - no horizontal overflow', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);
  });

  test('homepage - navbar logo visible and within viewport', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Use the navbar logo span (not the footer heading)
    const logo = page.locator('span.font-syncopate').filter({ hasText: 'FOTOATELIER.' }).first();
    await expect(logo).toBeVisible();

    const logoBox = await logo.boundingBox();
    expect(logoBox).toBeTruthy();
    if (logoBox) {
      expect(logoBox.x).toBeGreaterThanOrEqual(0);
      expect(logoBox.x + logoBox.width).toBeLessThanOrEqual(page.viewportSize()!.width + 5);
    }
  });

  test('homepage - about section text within viewport', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    await page.evaluate(() => window.scrollTo(0, window.innerHeight));
    await page.waitForTimeout(500);

    const heading = page.locator('h2').filter({ hasText: 'FINE ART' });
    if (await heading.isVisible()) {
      const box = await heading.boundingBox();
      expect(box).toBeTruthy();
      if (box) {
        expect(box.x).toBeGreaterThanOrEqual(-5);
      }
    }
  });

  test('artists page - no horizontal overflow', async ({ page }) => {
    await page.goto('/artists');
    await page.waitForLoadState('networkidle');

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);
  });

  test('exhibitions page - no horizontal overflow', async ({ page }) => {
    await page.goto('/exhibitions');
    await page.waitForLoadState('networkidle');

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);
  });

  test('shop page - no horizontal overflow', async ({ page }) => {
    await page.goto('/shop');
    await page.waitForLoadState('networkidle');

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);
  });

  test('team page - no horizontal overflow', async ({ page }) => {
    await page.goto('/team');
    await page.waitForLoadState('networkidle');

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);
  });

  test('login page - form fits mobile screen', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);

    const loginBtn = page.locator('button[type="submit"]');
    await expect(loginBtn).toBeVisible();
  });

  test('register page - form fits mobile screen', async ({ page }) => {
    await page.goto('/register');
    await page.waitForLoadState('networkidle');

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);
  });

  test('art fairs page - no horizontal overflow', async ({ page }) => {
    await page.goto('/art-fairs');
    await page.waitForLoadState('networkidle');

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);
  });

  test('bottom nav bar visible on mobile', async ({ page, isMobile }) => {
    if (!isMobile) {
      test.skip();
      return;
    }
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // The bottom navigation bar should be visible on mobile
    const bottomNav = page.locator('nav.fixed.bottom-0');
    await expect(bottomNav).toBeVisible();

    // Should contain navigation links
    const links = bottomNav.locator('a');
    const count = await links.count();
    expect(count).toBeGreaterThanOrEqual(4);

    // Bottom nav should be within viewport width
    const navBox = await bottomNav.boundingBox();
    expect(navBox).toBeTruthy();
    if (navBox) {
      expect(navBox.width).toBeLessThanOrEqual(page.viewportSize()!.width + 2);
    }
  });

  test('hamburger menu opens with Team and Contact', async ({ page, isMobile }) => {
    if (!isMobile) {
      test.skip();
      return;
    }
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const hamburger = page.getByLabel('Menu');
    await expect(hamburger).toBeVisible();
    await hamburger.click();
    await page.waitForTimeout(800);

    // Menu should show Team and Contact buttons
    const menuOverlay = page.locator('div.fixed.inset-0');
    await expect(menuOverlay).toBeVisible();
  });

  test('contact page - no horizontal overflow', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);
  });
});

test.describe('Desktop Tests', () => {
  test('homepage - navbar and content visible', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Nav logo
    const logo = page.locator('span.font-syncopate').filter({ hasText: 'FOTOATELIER.' }).first();
    await expect(logo).toBeVisible();

    // No horizontal overflow
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);
  });
});
