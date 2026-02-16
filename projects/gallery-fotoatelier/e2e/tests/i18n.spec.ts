import { test, expect } from '@playwright/test';

test.describe('Internationalization (i18n)', () => {
  test('can switch language to Georgian', async ({ page }) => {
    await page.goto('/');
    // Click language toggle (shows "KA" to switch to Georgian)
    await page.locator('button:has-text("KA")').click();
    // Navigation should now show Georgian text
    await expect(page.locator('text=მაღაზია')).toBeVisible();
    // Team link should be Georgian
    await expect(page.locator('text=გუნდი')).toBeVisible();
  });

  test('can switch back to English', async ({ page }) => {
    await page.goto('/');
    // Switch to Georgian first
    await page.locator('button:has-text("KA")').click();
    await expect(page.locator('text=მაღაზია')).toBeVisible();
    // Switch back to English
    await page.locator('button:has-text("EN")').click();
    await expect(page.locator('text=Shop')).toBeVisible();
  });

  test('Georgian text displays on shop page', async ({ page }) => {
    await page.goto('/shop');
    // Switch to Georgian
    await page.locator('button:has-text("KA")').click();
    // Filters should be in Georgian
    await expect(page.locator('text=ფილტრები')).toBeVisible();
    await expect(page.locator('text=კატეგორიები')).toBeVisible();
  });
});
