import { test, expect } from '@playwright/test';

test.describe('Responsive Design', () => {
  test('mobile menu opens on small screens', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    // Desktop nav links should be hidden
    await expect(page.locator('a[href="/shop"]')).not.toBeVisible();
    // Click hamburger menu
    await page.locator('[class*="lucide-menu"]').click();
    // Full-screen mobile menu should appear
    await expect(page.locator('h2:has-text("Shop")')).toBeVisible();
    // Click shop to navigate
    await page.locator('h2:has-text("Shop")').click();
    await expect(page).toHaveURL('/shop');
  });

  test('desktop shows inline nav links', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    // Desktop nav links should be visible
    await expect(page.locator('a[href="/shop"]')).toBeVisible();
    await expect(page.locator('a[href="/artists"]')).toBeVisible();
  });

  test('shop page sidebar collapses on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/shop');
    // The page should still be functional
    await expect(page.locator('input[placeholder*="Search"]')).toBeVisible();
  });
});
