import { test, expect } from '@playwright/test';

test.describe('Cart', () => {
  test('cart drawer opens and closes', async ({ page }) => {
    await page.goto('/');
    // Click cart icon
    await page.locator('[class*="lucide-shopping-cart"]').first().click();
    // Cart drawer should be visible
    await expect(page.locator('text=Your cart is empty')).toBeVisible();
    // Close cart
    await page.locator('[class*="lucide-x"]').last().click();
    await page.waitForTimeout(500);
  });

  test('add item from shop and see in cart', async ({ page }) => {
    // Navigate to artwork detail
    await page.goto('/artwork/caucasus-dawn');
    // Add to cart
    await page.locator('button:has-text("Add to Cart")').click();
    // Open cart drawer
    await page.locator('[class*="lucide-shopping-cart"]').first().click();
    // Should see the item
    await expect(page.locator('text=Caucasus Dawn')).toBeVisible();
  });

  test('can update quantity in cart', async ({ page }) => {
    // Add an item first
    await page.goto('/artwork/caucasus-dawn');
    await page.locator('button:has-text("Add to Cart")').click();
    // Open cart
    await page.locator('[class*="lucide-shopping-cart"]').first().click();
    // Click plus in the cart drawer
    const plusInCart = page.locator('[class*="lucide-plus"]').last();
    await plusInCart.click();
    // Quantity should show 2
    await expect(page.locator('text="2"')).toBeVisible();
  });

  test('can remove item from cart', async ({ page }) => {
    // Add an item first
    await page.goto('/artwork/caucasus-dawn');
    await page.locator('button:has-text("Add to Cart")').click();
    // Open cart
    await page.locator('[class*="lucide-shopping-cart"]').first().click();
    // Click trash icon
    await page.locator('[class*="lucide-trash"]').click();
    // Should show empty cart
    await expect(page.locator('text=Your cart is empty')).toBeVisible();
  });
});
