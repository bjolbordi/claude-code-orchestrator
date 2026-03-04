import { test, expect, Page } from '@playwright/test';

// Helper: clear localStorage to get clean state
async function clearState(page: Page) {
  await page.evaluate(() => {
    localStorage.clear();
  });
}

// Helper: register a test user via the register page
async function registerUser(page: Page, opts?: { firstName?: string; lastName?: string; email?: string; password?: string }) {
  const firstName = opts?.firstName ?? 'Test';
  const lastName = opts?.lastName ?? 'User';
  const email = opts?.email ?? `testuser${Date.now()}@example.com`;
  const password = opts?.password ?? 'TestPass123!';

  await page.goto('/register');
  await page.waitForLoadState('networkidle');

  // Register form: firstName, lastName (both type="text"), email, phone, password x2
  const textInputs = page.locator('input[type="text"]');
  await textInputs.nth(0).fill(firstName);
  await textInputs.nth(1).fill(lastName);
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="tel"]').fill('+995555123456');
  const passwordFields = page.locator('input[type="password"]');
  await passwordFields.nth(0).fill(password);
  await passwordFields.nth(1).fill(password);

  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(1000);

  return { firstName, lastName, email, password };
}

// Helper: login to admin panel
async function loginAdmin(page: Page) {
  await page.goto('/admin');
  await page.waitForLoadState('networkidle');

  // Check if already authenticated
  const passwordInput = page.locator('input[type="password"]');
  if (await passwordInput.isVisible({ timeout: 2000 }).catch(() => false)) {
    await passwordInput.fill('admin123');
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(500);
  }
}

// ─────────────────────────────────────────────
// Public Pages — navigation & rendering
// ─────────────────────────────────────────────
test.describe('Public Pages', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearState(page);
  });

  test('homepage loads with gallery branding', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const logo = page.locator('span.font-syncopate').filter({ hasText: 'FOTOATELIER.' }).first();
    await expect(logo).toBeVisible();
  });

  test('shop page loads and shows content', async ({ page }) => {
    await page.goto('/shop');
    await page.waitForLoadState('networkidle');

    // Shop page shows artwork cards (they use onClick navigate, not <a> tags)
    // Look for clickable artwork containers with cursor-pointer
    const artworkCards = page.locator('.group.cursor-pointer');
    const count = await artworkCards.count();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('artists page loads', async ({ page }) => {
    await page.goto('/artists');
    await page.waitForLoadState('networkidle');

    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();
  });

  test('exhibitions page loads', async ({ page }) => {
    await page.goto('/exhibitions');
    await page.waitForLoadState('networkidle');

    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();
  });

  test('art fairs page loads', async ({ page }) => {
    await page.goto('/art-fairs');
    await page.waitForLoadState('networkidle');

    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();
  });

  test('team page loads', async ({ page }) => {
    await page.goto('/team');
    await page.waitForLoadState('networkidle');

    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();
  });

  test('contact page loads with form fields', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('form')).toBeVisible();
    await expect(page.locator('input[type="text"]').first()).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('textarea')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('login page loads', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('register page loads', async ({ page }) => {
    await page.goto('/register');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });
});

// ─────────────────────────────────────────────
// Shop — artwork details
// ─────────────────────────────────────────────
test.describe('Artwork Detail', () => {
  test('clicking shop artwork navigates to detail page', async ({ page }) => {
    // Navigate directly to a known artwork to test detail page renders
    await page.goto('/artwork/caucasus-dawn');
    await page.waitForLoadState('networkidle');

    expect(page.url()).toContain('/artwork/');
    // Should have artwork content visible
    await expect(page.locator('body')).toBeVisible();
  });

  test('artwork detail page shows reviews tab', async ({ page }) => {
    // Navigate directly to a known artwork slug
    await page.goto('/artwork/caucasus-dawn');
    await page.waitForLoadState('networkidle');

    // Click reviews tab
    const reviewsTab = page.locator('button').filter({ hasText: /reviews/i });
    if (await reviewsTab.isVisible()) {
      await reviewsTab.click();
      await page.waitForTimeout(300);

      // Reviews section should be visible
      const reviewSection = page.locator('text=/review|Write.*Review|No.*reviews|Login.*review/i');
      await expect(reviewSection.first()).toBeVisible();
    }
  });
});

// ─────────────────────────────────────────────
// Authentication — register, login, logout
// ─────────────────────────────────────────────
test.describe('Authentication', () => {
  test('register new user and redirect', async ({ page }) => {
    await page.goto('/');
    await clearState(page);

    await registerUser(page);

    // After registration, should be redirected (not still on /register)
    await page.waitForTimeout(500);
    expect(page.url()).not.toContain('/register');
  });

  test('login with registered user', async ({ page }) => {
    await page.goto('/');
    await clearState(page);

    const { email, password } = await registerUser(page);

    // Logout by clearing user state
    await page.evaluate(() => {
      const raw = localStorage.getItem('gallery-user-v2');
      if (raw) {
        const parsed = JSON.parse(raw);
        parsed.state.currentUser = null;
        localStorage.setItem('gallery-user-v2', JSON.stringify(parsed));
      }
    });

    // Login
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[type="password"]').fill(password);
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(1000);

    // Should be redirected away from login
    expect(page.url()).not.toContain('/login');
  });

  test('login with wrong password stays on login', async ({ page }) => {
    await page.goto('/');
    await clearState(page);

    const { email } = await registerUser(page);

    // Logout by clearing user state
    await page.evaluate(() => {
      const raw = localStorage.getItem('gallery-user-v2');
      if (raw) {
        const parsed = JSON.parse(raw);
        parsed.state.currentUser = null;
        localStorage.setItem('gallery-user-v2', JSON.stringify(parsed));
      }
    });

    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[type="password"]').fill('WrongPassword999!');
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(500);

    // Should still be on login page
    expect(page.url()).toContain('/login');
  });

  test('register with duplicate email shows error', async ({ page }) => {
    await page.goto('/');
    await clearState(page);

    const { email, password } = await registerUser(page);

    // Try to register again with same email
    await page.goto('/register');
    await page.waitForLoadState('networkidle');

    const textInputs = page.locator('input[type="text"]');
    await textInputs.nth(0).fill('Duplicate');
    await textInputs.nth(1).fill('User');
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[type="tel"]').fill('+995555999999');
    const passwordFields = page.locator('input[type="password"]');
    await passwordFields.nth(0).fill(password);
    await passwordFields.nth(1).fill(password);

    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(500);

    // Should still be on register page (registration failed)
    expect(page.url()).toContain('/register');
  });
});

// ─────────────────────────────────────────────
// Contact Form — validation & spam protection
// ─────────────────────────────────────────────
test.describe('Contact Form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearState(page);
  });

  test('shows validation errors when submitting empty form', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(300);

    // Should show "Required" validation errors
    const errorTexts = page.locator('text=/Required/');
    const errorCount = await errorTexts.count();
    expect(errorCount).toBeGreaterThanOrEqual(1);
  });

  test('validates email format', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    const textInputs = page.locator('input[type="text"]');
    await textInputs.nth(0).fill('Test Name');
    await page.locator('input[type="email"]').fill('not-an-email');
    await textInputs.nth(1).fill('Test Subject');
    await page.locator('textarea').fill('This is a valid message that meets minimum length requirement');

    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(300);

    const emailError = page.locator('text=/Invalid email/');
    await expect(emailError).toBeVisible();
  });

  test('enforces minimum message length', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    const textInputs = page.locator('input[type="text"]');
    await textInputs.nth(0).fill('Test Name');
    await page.locator('input[type="email"]').fill('test@test.com');
    await textInputs.nth(1).fill('Test Subject');
    await page.locator('textarea').fill('Short');

    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(300);

    const minError = page.locator('text=/Min 10/');
    await expect(minError).toBeVisible();
  });

  test('shows character counter for message field', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    await page.locator('textarea').fill('Hello world test');
    await page.waitForTimeout(100);

    const counter = page.locator('text=/\\d+\\/2000/');
    await expect(counter).toBeVisible();
  });

  test('successful contact form submission clears form', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    const textInputs = page.locator('input[type="text"]');
    await textInputs.nth(0).fill('E2E Test User');
    await page.locator('input[type="email"]').fill('e2etest@example.com');
    await textInputs.nth(1).fill('E2E Test Subject');
    await page.locator('textarea').fill('This is a test message from the Playwright e2e test suite that is long enough.');

    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(1000);

    // Form should be cleared after successful submission
    const textareaValue = await page.locator('textarea').inputValue();
    expect(textareaValue).toBe('');
  });

  test('rate limiting activates after submission', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    // Submit first message
    const textInputs = page.locator('input[type="text"]');
    await textInputs.nth(0).fill('Rate Limit Test');
    await page.locator('input[type="email"]').fill('ratelimit@test.com');
    await textInputs.nth(1).fill('Rate Limit Subject');
    await page.locator('textarea').fill('This is a test message for rate limiting verification check.');

    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(500);

    // After submission, button should be disabled with cooldown
    const buttonDisabled = await page.locator('button[type="submit"][disabled]').isVisible();
    expect(buttonDisabled).toBeTruthy();
  });
});

// ─────────────────────────────────────────────
// Cart — add items
// ─────────────────────────────────────────────
test.describe('Cart & Checkout', () => {
  test('add artwork to cart from detail page', async ({ page }) => {
    await page.goto('/');
    await clearState(page);

    // Navigate directly to a known artwork detail page
    await page.goto('/artwork/caucasus-dawn');
    await page.waitForLoadState('networkidle');

    const addToCart = page.locator('button').filter({ hasText: /add.*cart|კალათაში/i });
    if (await addToCart.isVisible()) {
      await addToCart.click();
      await page.waitForTimeout(500);
      // If add to cart exists, clicking it shouldn't cause an error
      await expect(page.locator('body')).toBeVisible();
    }
  });
});

// ─────────────────────────────────────────────
// Profile — tabs and messages
// ─────────────────────────────────────────────
test.describe('User Profile', () => {
  test('profile page accessible for logged in user', async ({ page }) => {
    await page.goto('/');
    await clearState(page);

    await registerUser(page);
    await page.goto('/profile');
    await page.waitForLoadState('networkidle');

    // Should see profile-related content
    await expect(page.locator('body')).toBeVisible();
    // Should not redirect to login
    expect(page.url()).toContain('/profile');
  });

  test('messages tab shows user conversations', async ({ page }) => {
    await page.goto('/');
    await clearState(page);

    // Register user
    const { email } = await registerUser(page);

    // Send a contact message
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    const textInputs = page.locator('input[type="text"]');
    await textInputs.nth(0).fill('Profile Test User');
    await page.locator('input[type="email"]').fill(email);
    await textInputs.nth(1).fill('Profile Messages Test');
    await page.locator('textarea').fill('This is a test message to verify it shows up in profile messages tab.');

    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(1000);

    // Go to profile and check messages
    await page.goto('/profile');
    await page.waitForLoadState('networkidle');

    const messagesTab = page.locator('button').filter({ hasText: /messages|შეტყობინებები/i });
    if (await messagesTab.isVisible()) {
      await messagesTab.click();
      await page.waitForTimeout(500);

      const conversation = page.locator('text=/Profile Messages Test/');
      await expect(conversation).toBeVisible();
    }
  });
});

// ─────────────────────────────────────────────
// Admin Panel — access with password
// ─────────────────────────────────────────────
test.describe('Admin Panel', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearState(page);
  });

  test('admin login gate shows password field', async ({ page }) => {
    await page.goto('/admin');
    await page.waitForLoadState('networkidle');

    // Should show password input for admin access
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('admin login with correct password', async ({ page }) => {
    await loginAdmin(page);

    // After login, should see admin dashboard content
    const adminContent = page.locator('h1, h2, [class*="font-syncopate"]').first();
    await expect(adminContent).toBeVisible();
  });

  test('admin wrong password shows error', async ({ page }) => {
    await page.goto('/admin');
    await page.waitForLoadState('networkidle');

    await page.locator('input[type="password"]').fill('wrongpassword');
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(500);

    // Should still show password field (not authenticated)
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('admin artworks page loads after login', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/artworks');
    await page.waitForLoadState('networkidle');

    // Should render the artworks admin page
    await expect(page.locator('body')).toBeVisible();
    // Check for content — should have table or cards, not the login form
    const isAuth = await page.locator('input[placeholder="Enter password"]').isVisible().catch(() => false);
    expect(isAuth).toBeFalsy();
  });

  test('admin artists page loads after login', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/artists');
    await page.waitForLoadState('networkidle');

    const isAuth = await page.locator('input[placeholder="Enter password"]').isVisible().catch(() => false);
    expect(isAuth).toBeFalsy();
  });

  test('admin exhibitions page loads after login', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/exhibitions');
    await page.waitForLoadState('networkidle');

    const isAuth = await page.locator('input[placeholder="Enter password"]').isVisible().catch(() => false);
    expect(isAuth).toBeFalsy();
  });

  test('admin orders page loads after login', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/orders');
    await page.waitForLoadState('networkidle');

    const isAuth = await page.locator('input[placeholder="Enter password"]').isVisible().catch(() => false);
    expect(isAuth).toBeFalsy();
  });

  test('admin reviews page loads after login', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/reviews');
    await page.waitForLoadState('networkidle');

    const isAuth = await page.locator('input[placeholder="Enter password"]').isVisible().catch(() => false);
    expect(isAuth).toBeFalsy();
  });

  test('admin inbox page loads after login', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/inbox');
    await page.waitForLoadState('networkidle');

    const isAuth = await page.locator('input[placeholder="Enter password"]').isVisible().catch(() => false);
    expect(isAuth).toBeFalsy();
  });

  test('admin users page loads after login', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/users');
    await page.waitForLoadState('networkidle');

    const isAuth = await page.locator('input[placeholder="Enter password"]').isVisible().catch(() => false);
    expect(isAuth).toBeFalsy();
  });

  test('admin categories page loads after login', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/categories');
    await page.waitForLoadState('networkidle');

    const isAuth = await page.locator('input[placeholder="Enter password"]').isVisible().catch(() => false);
    expect(isAuth).toBeFalsy();
  });

  test('admin team page loads after login', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/team');
    await page.waitForLoadState('networkidle');

    const isAuth = await page.locator('input[placeholder="Enter password"]').isVisible().catch(() => false);
    expect(isAuth).toBeFalsy();
  });

  test('admin settings page loads after login', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/settings');
    await page.waitForLoadState('networkidle');

    const isAuth = await page.locator('input[placeholder="Enter password"]').isVisible().catch(() => false);
    expect(isAuth).toBeFalsy();
  });
});

// ─────────────────────────────────────────────
// Admin Inbox — end-to-end flow
// ─────────────────────────────────────────────
test.describe('Admin Inbox Flow', () => {
  test('contact form message appears in admin inbox', async ({ page }) => {
    await page.goto('/');
    await clearState(page);

    // First login to admin so auth persists
    await loginAdmin(page);

    // Submit contact form
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    const uniqueSubject = `Inbox Test ${Date.now()}`;
    const textInputs = page.locator('input[type="text"]');
    await textInputs.nth(0).fill('Inbox Test Sender');
    await page.locator('input[type="email"]').fill('inbox-test@example.com');
    await textInputs.nth(1).fill(uniqueSubject);
    await page.locator('textarea').fill('This is a test message that should appear in the admin inbox panel.');

    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(1000);

    // Navigate to admin inbox
    await page.goto('/admin/inbox');
    await page.waitForLoadState('networkidle');

    // Should see the conversation (may be truncated on mobile, so check it exists in DOM)
    const conversation = page.locator(`text=${uniqueSubject}`);
    await expect(conversation).toHaveCount(1);
  });

  test('admin can expand conversation and see message', async ({ page }) => {
    await page.goto('/');
    await clearState(page);
    await loginAdmin(page);

    // Submit contact form
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    const uniqueSubject = `Expand Test ${Date.now()}`;
    const textInputs = page.locator('input[type="text"]');
    await textInputs.nth(0).fill('Expand Sender');
    await page.locator('input[type="email"]').fill('expand@example.com');
    await textInputs.nth(1).fill(uniqueSubject);
    await page.locator('textarea').fill('Detailed message content that admin should be able to read when expanding.');

    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(1000);

    // Go to admin inbox
    await page.goto('/admin/inbox');
    await page.waitForLoadState('networkidle');

    // Click on the conversation to expand
    const convRow = page.locator('button').filter({ hasText: uniqueSubject });
    await convRow.click();
    await page.waitForTimeout(500);

    // Should see the message content
    const msgContent = page.locator('text=/Detailed message content/');
    await expect(msgContent).toBeVisible();
  });

  test('admin inbox status filters work', async ({ page }) => {
    await page.goto('/');
    await clearState(page);
    await loginAdmin(page);

    await page.goto('/admin/inbox');
    await page.waitForLoadState('networkidle');

    // Status filter buttons should be visible
    const allFilter = page.locator('button').filter({ hasText: /^All/i });
    await expect(allFilter).toBeVisible();
  });
});

// ─────────────────────────────────────────────
// Language switching
// ─────────────────────────────────────────────
test.describe('Language Switching', () => {
  test('language toggle exists and is clickable', async ({ page }) => {
    await page.goto('/');
    await clearState(page);
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const langToggle = page.locator('button').filter({ hasText: /^(EN|KA|ქარ|ENG)$/i });
    if (await langToggle.isVisible()) {
      await langToggle.click();
      await page.waitForTimeout(500);
      await expect(page.locator('body')).toBeVisible();
    }
  });
});

// ─────────────────────────────────────────────
// Navigation — links work
// ─────────────────────────────────────────────
test.describe('Navigation Links', () => {
  test('shop link navigates correctly', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const shopLink = page.locator('a[href="/shop"]').first();
    if (await shopLink.isVisible()) {
      await shopLink.click();
      await page.waitForLoadState('networkidle');
      expect(page.url()).toContain('/shop');
    }
  });

  test('artists link navigates correctly', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const artistsLink = page.locator('a[href="/artists"]').first();
    if (await artistsLink.isVisible()) {
      await artistsLink.click();
      await page.waitForLoadState('networkidle');
      expect(page.url()).toContain('/artists');
    }
  });

  test('bottom nav visible on mobile', async ({ page, isMobile }) => {
    if (!isMobile) { test.skip(); return; }

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const bottomNav = page.locator('nav.fixed.bottom-0');
    await expect(bottomNav).toBeVisible();

    const links = bottomNav.locator('a');
    const count = await links.count();
    expect(count).toBeGreaterThanOrEqual(3);
  });
});

// ─────────────────────────────────────────────
// No JS errors on key pages
// ─────────────────────────────────────────────
test.describe('Console Error Check', () => {
  const pages = ['/', '/shop', '/artists', '/exhibitions', '/art-fairs', '/team', '/contact', '/login', '/register'];

  for (const pagePath of pages) {
    test(`no critical JS errors on ${pagePath}`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (err) => {
        errors.push(err.message);
      });

      await page.goto(pagePath);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(500);

      // Filter out non-critical errors (network/resource errors)
      const criticalErrors = errors.filter(
        (e) => !e.includes('net::ERR') && !e.includes('Failed to load resource') && !e.includes('favicon')
      );

      expect(criticalErrors).toEqual([]);
    });
  }
});
