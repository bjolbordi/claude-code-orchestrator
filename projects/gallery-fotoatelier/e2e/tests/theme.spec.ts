import { test, expect } from '@playwright/test';

test.describe('Theme Toggle', () => {
  test('can toggle dark mode', async ({ page }) => {
    await page.goto('/');
    // Click theme toggle (Moon icon = switch to dark)
    await page.locator('[class*="lucide-moon"]').first().click();
    // HTML should have dark class
    await expect(page.locator('html')).toHaveClass(/dark/);
  });

  test('can toggle back to light mode', async ({ page }) => {
    await page.goto('/');
    // Switch to dark
    await page.locator('[class*="lucide-moon"]').first().click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    // Switch back to light (Sun icon)
    await page.locator('[class*="lucide-sun"]').first().click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
  });
});
