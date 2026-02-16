import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test('homepage loads with hero section', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('text=FOTOATELIER')).toBeVisible();
  });

  test('can navigate to shop page', async ({ page }) => {
    await page.goto('/');
    await page.click('a[href="/shop"]');
    await expect(page).toHaveURL('/shop');
    await expect(page.locator('text=All')).toBeVisible();
  });

  test('can navigate to artists page', async ({ page }) => {
    await page.goto('/');
    await page.click('a[href="/artists"]');
    await expect(page).toHaveURL('/artists');
  });

  test('can navigate to exhibitions page', async ({ page }) => {
    await page.goto('/');
    await page.click('a[href="/exhibitions"]');
    await expect(page).toHaveURL('/exhibitions');
  });

  test('can navigate to art fairs page', async ({ page }) => {
    await page.goto('/');
    await page.click('a[href="/art-fairs"]');
    await expect(page).toHaveURL('/art-fairs');
  });

  test('can navigate to team page', async ({ page }) => {
    await page.goto('/');
    await page.click('a[href="/team"]');
    await expect(page).toHaveURL('/team');
  });

  test('logo navigates back to home', async ({ page }) => {
    await page.goto('/shop');
    await page.locator('text=FOTOATELIER.').first().click();
    await expect(page).toHaveURL('/');
  });
});
