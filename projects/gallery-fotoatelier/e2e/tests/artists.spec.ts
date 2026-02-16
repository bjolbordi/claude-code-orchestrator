import { test, expect } from '@playwright/test';

test.describe('Artists', () => {
  test('artists page shows all artists', async ({ page }) => {
    await page.goto('/artists');
    await expect(page.locator('text=Nino Machavariani')).toBeVisible();
    await expect(page.locator('text=Giorgi Beridze')).toBeVisible();
    await expect(page.locator('text=Tamar Javakhishvili')).toBeVisible();
  });

  test('clicking artist navigates to detail page', async ({ page }) => {
    await page.goto('/artists');
    await page.locator('text=Nino Machavariani').click();
    await expect(page).toHaveURL('/artists/nino-machavariani');
    await expect(page.locator('h1:has-text("Nino Machavariani")')).toBeVisible();
  });

  test('artist detail shows artworks', async ({ page }) => {
    await page.goto('/artists/nino-machavariani');
    // Should show artist's artworks
    await expect(page.locator('text=Caucasus Dawn')).toBeVisible();
  });
});
