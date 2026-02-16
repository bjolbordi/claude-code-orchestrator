import { test, expect } from '@playwright/test';

test.describe('Artwork Detail', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/artwork/caucasus-dawn');
  });

  test('displays artwork title and artist', async ({ page }) => {
    await expect(page.locator('text=Caucasus Dawn')).toBeVisible();
    await expect(page.locator('text=Nino Machavariani')).toBeVisible();
  });

  test('displays price', async ({ page }) => {
    await expect(page.locator('text=$240')).toBeVisible();
  });

  test('frame selection changes price', async ({ page }) => {
    // Click "Black Frame" option
    await page.locator('button:has-text("Black Frame")').click();
    // Price should increase by 15%: $240 -> $276
    await expect(page.locator('text=$276')).toBeVisible();
  });

  test('quantity controls work', async ({ page }) => {
    // Default quantity is 1
    await expect(page.locator('text="1"')).toBeVisible();
    // Click plus
    const plusButton = page.locator('button').filter({ has: page.locator('[class*="lucide-plus"]') }).last();
    await plusButton.click();
    // Quantity should be 2
    const quantityDisplay = page.locator('.font-syncopate:has-text("2")');
    await expect(quantityDisplay).toBeVisible();
  });

  test('tab navigation works', async ({ page }) => {
    // Click "About the Artist" tab
    await page.locator('button:has-text("About the Artist")').click();
    // Should show artist bio section
    await expect(page.locator('text=works')).toBeVisible();

    // Click "Shipping" tab
    await page.locator('button:has-text("Shipping")').click();
    await expect(page.locator('text=Worldwide shipping')).toBeVisible();
  });

  test('add to cart button works', async ({ page }) => {
    await page.locator('button:has-text("Add to Cart")').click();
    // Cart badge should show 1
    await expect(page.locator('.rounded-full:has-text("1")')).toBeVisible();
  });
});
