import { test, expect } from '@playwright/test';

test.describe('Shop', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/shop');
  });

  test('displays artwork grid', async ({ page }) => {
    // Should show artwork cards
    const cards = page.locator('[class*="aspect-"]');
    await expect(cards.first()).toBeVisible();
  });

  test('search filters artworks', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search"]');
    await searchInput.fill('Caucasus');
    // Wait for filter to apply
    await page.waitForTimeout(300);
    // Should show filtered results
    await expect(page.locator('text=Caucasus Dawn')).toBeVisible();
  });

  test('category filter works', async ({ page }) => {
    // Click on a category
    await page.locator('button:has-text("Abstract")').click();
    await page.waitForTimeout(300);
    // Should show filtered results
    const heading = page.locator('h3:has-text("Abstract")');
    await expect(heading).toBeVisible();
  });

  test('can click into artwork detail', async ({ page }) => {
    // Click the first artwork card
    await page.locator('[class*="cursor-pointer"]').first().click();
    // Should navigate to artwork detail page
    await expect(page).toHaveURL(/\/artwork\/.+/);
  });
});
