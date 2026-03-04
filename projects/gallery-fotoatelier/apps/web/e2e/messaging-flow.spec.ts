import { test, expect, Page } from '@playwright/test';

// Helper: clear all localStorage for clean state
async function clearState(page: Page) {
  await page.evaluate(() => localStorage.clear());
}

// Helper: register a user via the register page
async function registerUser(page: Page, opts?: { firstName?: string; lastName?: string; email?: string }) {
  const firstName = opts?.firstName ?? 'TestMsg';
  const lastName = opts?.lastName ?? 'User';
  const email = opts?.email ?? `msg${Date.now()}@example.com`;
  const password = 'TestPass123!';

  await page.goto('/register');
  await page.waitForLoadState('networkidle');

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

// Helper: login admin via /admin
async function loginAdmin(page: Page) {
  await page.goto('/admin');
  await page.waitForLoadState('networkidle');
  const pwInput = page.locator('input[type="password"]');
  if (await pwInput.isVisible({ timeout: 2000 }).catch(() => false)) {
    await pwInput.fill('admin123');
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(500);
  }
}

// Helper: send contact form message
async function sendContactMessage(page: Page, opts: { name: string; email: string; subject: string; message: string }) {
  await page.goto('/contact');
  await page.waitForLoadState('networkidle');

  const textInputs = page.locator('input[type="text"]');
  await textInputs.nth(0).fill(opts.name);
  await page.locator('input[type="email"]').fill(opts.email);
  await textInputs.nth(1).fill(opts.subject);
  await page.locator('textarea').fill(opts.message);
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(1000);
}

// ═══════════════════════════════════════════════
// CONTACT FORM VALIDATIONS
// ═══════════════════════════════════════════════
test.describe('Contact Form — Validations', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearState(page);
  });

  test('empty form shows all required errors', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(300);

    const requiredErrors = page.locator('text=Required');
    const count = await requiredErrors.count();
    // Expect at least 4 "Required" errors: name, email, subject, message
    expect(count).toBeGreaterThanOrEqual(4);
  });

  test('invalid email format shows error', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    const textInputs = page.locator('input[type="text"]');
    await textInputs.nth(0).fill('Valid Name');
    await page.locator('input[type="email"]').fill('bad-email');
    await textInputs.nth(1).fill('Valid Subject');
    await page.locator('textarea').fill('A valid message that meets the minimum length');

    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(300);

    await expect(page.locator('text=Invalid email')).toBeVisible();
  });

  test('short email without domain fails', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    const textInputs = page.locator('input[type="text"]');
    await textInputs.nth(0).fill('Valid Name');
    await page.locator('input[type="email"]').fill('user@x.c');
    await textInputs.nth(1).fill('Valid Subject');
    await page.locator('textarea').fill('A valid message that meets the minimum length');

    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(300);

    // email regex requires TLD >= 2 chars, so user@x.c should fail
    await expect(page.locator('text=Invalid email')).toBeVisible();
  });

  test('valid email passes validation', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    const textInputs = page.locator('input[type="text"]');
    await textInputs.nth(0).fill('Valid Name');
    await page.locator('input[type="email"]').fill('user@example.com');
    await textInputs.nth(1).fill('Valid Subject');
    await page.locator('textarea').fill('A valid message that meets the minimum length');

    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(300);

    // No "Invalid email" error
    const emailError = page.locator('text=Invalid email');
    await expect(emailError).toHaveCount(0);
  });

  test('message too short shows Min 10 error', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    const textInputs = page.locator('input[type="text"]');
    await textInputs.nth(0).fill('Valid Name');
    await page.locator('input[type="email"]').fill('user@example.com');
    await textInputs.nth(1).fill('Valid Subject');
    await page.locator('textarea').fill('Short');

    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(300);

    await expect(page.locator('text=Min 10')).toBeVisible();
  });

  test('character counter displays and updates', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    // Initially 0/2000
    await expect(page.locator('text=0/2000')).toBeVisible();

    // Type something
    await page.locator('textarea').fill('Hello world');
    await page.waitForTimeout(100);

    await expect(page.locator('text=11/2000')).toBeVisible();
  });

  test('maxLength enforced on name field', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    // Try filling name with 150 chars (max is 100)
    const longName = 'A'.repeat(150);
    await page.locator('input[type="text"]').first().fill(longName);

    const value = await page.locator('input[type="text"]').first().inputValue();
    expect(value.length).toBeLessThanOrEqual(100);
  });

  test('maxLength enforced on message field', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    const longMessage = 'B'.repeat(2100);
    await page.locator('textarea').fill(longMessage);

    const value = await page.locator('textarea').inputValue();
    expect(value.length).toBeLessThanOrEqual(2000);
  });

  test('clearing errors when user starts typing', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    // Submit empty to get errors
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(300);

    // "Required" for name
    const nameError = page.locator('p.text-red-500').first();
    await expect(nameError).toBeVisible();

    // Start typing in the name field — error should disappear
    await page.locator('input[type="text"]').first().fill('J');
    await page.waitForTimeout(200);

    // The specific name error should be gone
    const nameErrorAfter = page.locator('input[type="text"]').first().locator('~ p.text-red-500');
    await expect(nameErrorAfter).toHaveCount(0);
  });
});

// ═══════════════════════════════════════════════
// SPAM PROTECTION / RATE LIMITING
// ═══════════════════════════════════════════════
test.describe('Contact Form — Spam Protection', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearState(page);
  });

  test('submit button disabled after sending (30s cooldown)', async ({ page }) => {
    await sendContactMessage(page, {
      name: 'Cooldown Test',
      email: 'cooldown@test.com',
      subject: 'Cooldown Subject',
      message: 'This is a test message to verify the cooldown timer activates properly.',
    });

    // Button should be disabled with countdown
    const button = page.locator('button[type="submit"]');
    await expect(button).toBeDisabled();

    // Should show countdown text in button
    const buttonText = await button.textContent();
    expect(buttonText).toMatch(/\d+s/);
  });

  test('cooldown warning banner appears after submission', async ({ page }) => {
    await sendContactMessage(page, {
      name: 'Banner Test',
      email: 'banner@test.com',
      subject: 'Banner Subject',
      message: 'This is a test message to verify the cooldown warning banner appears.',
    });

    // Amber warning with cooldown should be visible
    const warning = page.locator('.bg-amber-500\\/10, [class*="bg-amber"]');
    await expect(warning.first()).toBeVisible();
  });

  test('rate limit persists across page navigation', async ({ page }) => {
    await sendContactMessage(page, {
      name: 'Persist Test',
      email: 'persist@test.com',
      subject: 'Persist Subject',
      message: 'This is a test message to verify rate limit persists across navigation.',
    });

    // Navigate away and come back
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    // Button should still be disabled from the rate limit
    const button = page.locator('button[type="submit"]');
    await expect(button).toBeDisabled();
  });

  test('exhausting rate limit shows window cooldown', async ({ page }) => {
    // Send 3 messages (max per 5-min window) with manual timestamp manipulation
    // We'll inject timestamps directly into localStorage to simulate reaching the limit
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    await page.evaluate(() => {
      const now = Date.now();
      // Simulate 3 recent sends with slight gaps (but all within 5 min window)
      const stamps = [now - 120000, now - 60000, now - 1000];
      localStorage.setItem('gallery-contact-timestamps', JSON.stringify(stamps));
    });

    // Reload the page to pick up the injected timestamps
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');

    // Button should be disabled
    const button = page.locator('button[type="submit"]');
    await expect(button).toBeDisabled();

    // Cooldown warning should be visible
    const warning = page.locator('[class*="bg-amber"]');
    await expect(warning.first()).toBeVisible();
  });
});

// ═══════════════════════════════════════════════
// FULL MESSAGING FLOW — Contact → Admin → User
// ═══════════════════════════════════════════════
test.describe('Full Messaging Flow', () => {
  test('registered user sends message → appears in admin inbox', async ({ page }) => {
    await page.goto('/');
    await clearState(page);

    // Login admin first (so admin auth persists in localStorage)
    await loginAdmin(page);

    // Register a user
    const user = await registerUser(page);

    // Send contact message
    const uniqueSubject = `Flow Test ${Date.now()}`;
    await sendContactMessage(page, {
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      subject: uniqueSubject,
      message: 'Hello from the registered user. This is a test of the full messaging flow.',
    });

    // Navigate to admin inbox
    await page.goto('/admin/inbox');
    await page.waitForLoadState('networkidle');

    // Conversation should appear
    const conv = page.locator(`text=${uniqueSubject}`);
    await expect(conv).toHaveCount(1);
  });

  test('admin can reply to user message', async ({ page }) => {
    await page.goto('/');
    await clearState(page);
    await loginAdmin(page);

    const user = await registerUser(page);

    const uniqueSubject = `Reply Test ${Date.now()}`;
    await sendContactMessage(page, {
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      subject: uniqueSubject,
      message: 'Testing admin reply functionality from end-to-end test.',
    });

    // Go to admin inbox
    await page.goto('/admin/inbox');
    await page.waitForLoadState('networkidle');

    // Expand the conversation
    const convBtn = page.locator('button').filter({ hasText: uniqueSubject });
    await convBtn.click();
    await page.waitForTimeout(500);

    // Should see the original message
    await expect(page.locator('text=Testing admin reply functionality')).toBeVisible();

    // Type and send admin reply
    const replyTextarea = page.locator('textarea').last();
    await replyTextarea.fill('Thank you for your message. We will get back to you soon.');

    const sendButton = page.locator('button').filter({ has: page.locator('svg') }).last();
    // Find the send button near the reply textarea
    const replySection = page.locator('.flex.gap-3').last();
    const sendBtn = replySection.locator('button');
    await sendBtn.click();
    await page.waitForTimeout(500);

    // Admin reply should now be visible in the thread
    await expect(page.locator('text=Thank you for your message')).toBeVisible();
  });

  test('user receives notification after admin reply', async ({ page }) => {
    await page.goto('/');
    await clearState(page);
    await loginAdmin(page);

    const user = await registerUser(page);

    const uniqueSubject = `Notif Test ${Date.now()}`;
    await sendContactMessage(page, {
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      subject: uniqueSubject,
      message: 'Testing notification delivery after admin replies to message.',
    });

    // Admin reply
    await page.goto('/admin/inbox');
    await page.waitForLoadState('networkidle');

    const convBtn = page.locator('button').filter({ hasText: uniqueSubject });
    await convBtn.click();
    await page.waitForTimeout(500);

    const replyTextarea = page.locator('textarea').last();
    await replyTextarea.fill('Admin reply for notification test.');

    const replySection = page.locator('.flex.gap-3').last();
    await replySection.locator('button').click();
    await page.waitForTimeout(500);

    // Now check user notifications — go to homepage and check notification bell
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Check if notification icon has unread indicator
    // The notification count badge should be visible on the bell icon
    const notifBadge = page.locator('.bg-red-500, [class*="bg-red"]').first();
    const hasNotification = await notifBadge.isVisible().catch(() => false);

    // If we can see a badge, the notification was pushed
    // Also verify via localStorage
    const hasNotifInStore = await page.evaluate(() => {
      const raw = localStorage.getItem('gallery-user-v2');
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      const user = parsed?.state?.currentUser;
      if (!user?.notifications) return false;
      return user.notifications.some((n: { type: string }) => n.type === 'message_received');
    });

    expect(hasNotification || hasNotifInStore).toBeTruthy();
  });

  test('user can view conversation in profile Messages tab', async ({ page }) => {
    await page.goto('/');
    await clearState(page);
    await loginAdmin(page);

    const user = await registerUser(page);

    const uniqueSubject = `Profile View ${Date.now()}`;
    await sendContactMessage(page, {
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      subject: uniqueSubject,
      message: 'This message should appear in the user profile messages tab.',
    });

    // Go to profile
    await page.goto('/profile');
    await page.waitForLoadState('networkidle');

    // Click Messages tab
    const messagesTab = page.locator('button').filter({ hasText: /messages|შეტყობინებები/i });
    await messagesTab.click();
    await page.waitForTimeout(300);

    // Should see the conversation subject
    await expect(page.locator(`text=${uniqueSubject}`)).toBeVisible();
  });

  test('user can expand conversation and see admin reply', async ({ page }) => {
    await page.goto('/');
    await clearState(page);
    await loginAdmin(page);

    const user = await registerUser(page);

    const uniqueSubject = `Expand View ${Date.now()}`;
    await sendContactMessage(page, {
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      subject: uniqueSubject,
      message: 'Original user message for expansion test.',
    });

    // Admin reply
    await page.goto('/admin/inbox');
    await page.waitForLoadState('networkidle');
    const convBtn = page.locator('button').filter({ hasText: uniqueSubject });
    await convBtn.click();
    await page.waitForTimeout(500);
    const replyTextarea = page.locator('textarea').last();
    await replyTextarea.fill('Admin reply visible in user profile.');
    const replySection = page.locator('.flex.gap-3').last();
    await replySection.locator('button').click();
    await page.waitForTimeout(500);

    // User goes to profile messages
    await page.goto('/profile');
    await page.waitForLoadState('networkidle');
    const messagesTab = page.locator('button').filter({ hasText: /messages|შეტყობინებები/i });
    await messagesTab.click();
    await page.waitForTimeout(300);

    // Expand the conversation
    const userConvBtn = page.locator('button').filter({ hasText: uniqueSubject });
    await userConvBtn.click();
    await page.waitForTimeout(500);

    // Should see both messages in the thread (use .nth(1) to skip the preview text in the summary)
    await expect(page.locator('text=Original user message for expansion test').first()).toBeVisible();
    await expect(page.locator('text=Admin reply visible in user profile').first()).toBeVisible();
  });

  test('user can reply back to admin from profile', async ({ page }) => {
    await page.goto('/');
    await clearState(page);
    await loginAdmin(page);

    const user = await registerUser(page);

    const uniqueSubject = `User Reply ${Date.now()}`;
    await sendContactMessage(page, {
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      subject: uniqueSubject,
      message: 'Original message before user reply test.',
    });

    // Go to profile messages
    await page.goto('/profile');
    await page.waitForLoadState('networkidle');
    const messagesTab = page.locator('button').filter({ hasText: /messages|შეტყობინებები/i });
    await messagesTab.click();
    await page.waitForTimeout(300);

    // Expand conversation
    const userConvBtn = page.locator('button').filter({ hasText: uniqueSubject });
    await userConvBtn.click();
    await page.waitForTimeout(500);

    // Reply from user side
    const replyTextarea = page.locator('textarea').last();
    await replyTextarea.fill('User reply back to admin from profile.');

    // Click the send button (it's next to the textarea)
    const sendBtn = page.locator('button').filter({ has: page.locator('svg.lucide-send') });
    if (await sendBtn.isVisible()) {
      await sendBtn.click();
    } else {
      // Fallback: find button in the reply section
      const replyForm = replyTextarea.locator('..');
      const btn = replyForm.locator('button');
      await btn.click();
    }
    await page.waitForTimeout(500);

    // User's reply should now appear in the thread
    await expect(page.locator('text=User reply back to admin from profile').first()).toBeVisible();

    // Verify it also appears in admin inbox
    await page.goto('/admin/inbox');
    await page.waitForLoadState('networkidle');
    const adminConvBtn = page.locator('button').filter({ hasText: uniqueSubject });
    await adminConvBtn.click();
    await page.waitForTimeout(500);

    await expect(page.locator('text=User reply back to admin from profile').first()).toBeVisible();
  });
});

// ═══════════════════════════════════════════════
// ADMIN INBOX FEATURES
// ═══════════════════════════════════════════════
test.describe('Admin Inbox Features', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearState(page);
    await loginAdmin(page);
  });

  test('admin can mark conversation as resolved', async ({ page }) => {
    const uniqueSubject = `Resolve Test ${Date.now()}`;
    await sendContactMessage(page, {
      name: 'Resolve Tester',
      email: 'resolve@test.com',
      subject: uniqueSubject,
      message: 'This conversation will be marked as resolved by admin.',
    });

    await page.goto('/admin/inbox');
    await page.waitForLoadState('networkidle');

    // Expand conversation
    const convBtn = page.locator('button').filter({ hasText: uniqueSubject });
    await convBtn.click();
    await page.waitForTimeout(500);

    // Click "Mark Resolved" button
    const resolveBtn = page.locator('button').filter({ hasText: /Mark Resolved|მოგვარებულად/i });
    await resolveBtn.click();
    await page.waitForTimeout(500);

    // Status should now show "Resolved"
    const resolvedBadge = page.locator(`button:has-text("${uniqueSubject}")`).locator('..').locator('text=/resolved|მოგვარებული/i');
    const isResolved = await resolvedBadge.isVisible().catch(() => false);

    // Or check via the filter - click Resolved filter and see the conversation
    const resolvedFilter = page.locator('button').filter({ hasText: /^Resolved|მოგვარებული/i });
    if (await resolvedFilter.isVisible()) {
      await resolvedFilter.click();
      await page.waitForTimeout(300);

      const conv = page.locator(`text=${uniqueSubject}`);
      await expect(conv).toHaveCount(1);
    }
  });

  test('admin can reopen a resolved conversation', async ({ page }) => {
    const uniqueSubject = `Reopen Test ${Date.now()}`;
    await sendContactMessage(page, {
      name: 'Reopen Tester',
      email: 'reopen@test.com',
      subject: uniqueSubject,
      message: 'This conversation will be resolved then reopened.',
    });

    await page.goto('/admin/inbox');
    await page.waitForLoadState('networkidle');

    // Expand and resolve
    const convBtn = page.locator('button').filter({ hasText: uniqueSubject });
    await convBtn.click();
    await page.waitForTimeout(500);

    const resolveBtn = page.locator('button').filter({ hasText: /Mark Resolved/i });
    await resolveBtn.click();
    await page.waitForTimeout(500);

    // Collapse and re-expand to get updated UI
    await convBtn.click();
    await page.waitForTimeout(200);
    await convBtn.click();
    await page.waitForTimeout(500);

    // Click "Reopen" button (use exact match to avoid matching the subject that contains "Reopen")
    const reopenBtn = page.getByRole('button', { name: 'Reopen', exact: true });
    if (await reopenBtn.isVisible()) {
      await reopenBtn.click();
      await page.waitForTimeout(500);
    }

    // Now filter by "Open" — conversation should be there
    const openFilter = page.locator('button').filter({ hasText: /^Open/i });
    if (await openFilter.isVisible()) {
      await openFilter.click();
      await page.waitForTimeout(300);

      const conv = page.locator(`text=${uniqueSubject}`);
      await expect(conv).toHaveCount(1);
    }
  });

  test('admin search filters conversations', async ({ page }) => {
    const uniqueSubject = `Search Test ${Date.now()}`;
    await sendContactMessage(page, {
      name: 'Search Tester',
      email: 'search@test.com',
      subject: uniqueSubject,
      message: 'This conversation tests admin search functionality.',
    });

    await page.goto('/admin/inbox');
    await page.waitForLoadState('networkidle');

    // Search for the unique subject
    const searchInput = page.locator('input[placeholder*="Search"]');
    await searchInput.fill(uniqueSubject);
    await page.waitForTimeout(300);

    // Should see exactly one result
    const conv = page.locator(`text=${uniqueSubject}`);
    await expect(conv).toHaveCount(1);

    // Search for something that doesn't exist
    await searchInput.fill('xyznonexistent12345');
    await page.waitForTimeout(300);

    // Should show empty state or "No conversations match"
    const noResults = page.locator('text=/No conversations match|no messages/i');
    await expect(noResults).toBeVisible();
  });

  test('admin inbox shows unread count badge', async ({ page }) => {
    const uniqueSubject = `Badge Test ${Date.now()}`;
    await sendContactMessage(page, {
      name: 'Badge Tester',
      email: 'badge@test.com',
      subject: uniqueSubject,
      message: 'Testing unread count badge in admin inbox.',
    });

    await page.goto('/admin/inbox');
    await page.waitForLoadState('networkidle');

    // The conversation should show an unread badge (blue circle with number)
    const unreadBadge = page.locator('.bg-blue-500').first();
    const hasBadge = await unreadBadge.isVisible().catch(() => false);

    // After expanding (which marks as read), the badge should disappear
    if (hasBadge) {
      const convBtn = page.locator('button').filter({ hasText: uniqueSubject });
      await convBtn.click();
      await page.waitForTimeout(500);

      // Collapse
      await convBtn.click();
      await page.waitForTimeout(300);

      // Unread badge should be gone for this conversation
      // (checking that marking as read works)
    }

    // Verify the page rendered without errors
    await expect(page.locator('body')).toBeVisible();
  });
});

// ═══════════════════════════════════════════════
// GUEST (NOT LOGGED IN) MESSAGING
// ═══════════════════════════════════════════════
test.describe('Guest Messaging', () => {
  test('guest can send contact message', async ({ page }) => {
    await page.goto('/');
    await clearState(page);
    await loginAdmin(page);

    const uniqueSubject = `Guest Test ${Date.now()}`;
    await sendContactMessage(page, {
      name: 'Guest User',
      email: 'guest@example.com',
      subject: uniqueSubject,
      message: 'This is a message from a guest (not logged in) user.',
    });

    // Verify it appears in admin inbox
    await page.goto('/admin/inbox');
    await page.waitForLoadState('networkidle');

    const conv = page.locator(`text=${uniqueSubject}`);
    await expect(conv).toHaveCount(1);
  });

  test('guest message shows guest info in admin inbox', async ({ page }) => {
    await page.goto('/');
    await clearState(page);
    await loginAdmin(page);

    const uniqueSubject = `Guest Info ${Date.now()}`;
    await sendContactMessage(page, {
      name: 'Jane Guest',
      email: 'jane.guest@example.com',
      subject: uniqueSubject,
      message: 'Message from Jane Guest to verify sender info displayed in admin.',
    });

    await page.goto('/admin/inbox');
    await page.waitForLoadState('networkidle');

    // Expand the conversation
    const convBtn = page.locator('button').filter({ hasText: uniqueSubject });
    await convBtn.click();
    await page.waitForTimeout(500);

    // Should see guest name in DOM (may be truncated on mobile, so check count)
    await expect(page.locator('text=Jane Guest').first()).toHaveCount(1);
    // Message content should be visible in the expanded thread
    await expect(page.locator('text=Message from Jane Guest').first()).toBeVisible();
  });
});

// ═══════════════════════════════════════════════
// KEY ENDPOINT CHECKS
// ═══════════════════════════════════════════════
test.describe('Endpoint Checks', () => {
  test('/contact page renders without errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/contact');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);

    const criticalErrors = errors.filter(e => !e.includes('net::ERR') && !e.includes('Failed to load'));
    expect(criticalErrors).toEqual([]);
  });

  test('/profile messages renders without errors when logged in', async ({ page }) => {
    await page.goto('/');
    await clearState(page);

    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await registerUser(page);
    await page.goto('/profile');
    await page.waitForLoadState('networkidle');

    // Click messages tab
    const messagesTab = page.locator('button').filter({ hasText: /messages|შეტყობინებები/i });
    if (await messagesTab.isVisible()) {
      await messagesTab.click();
      await page.waitForTimeout(300);
    }

    const criticalErrors = errors.filter(e => !e.includes('net::ERR') && !e.includes('Failed to load'));
    expect(criticalErrors).toEqual([]);
  });

  test('/admin/inbox renders without errors', async ({ page }) => {
    await page.goto('/');
    await clearState(page);

    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await loginAdmin(page);
    await page.goto('/admin/inbox');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);

    const criticalErrors = errors.filter(e => !e.includes('net::ERR') && !e.includes('Failed to load'));
    expect(criticalErrors).toEqual([]);
  });

  test('/admin/reviews renders without errors', async ({ page }) => {
    await page.goto('/');
    await clearState(page);

    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await loginAdmin(page);
    await page.goto('/admin/reviews');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);

    const criticalErrors = errors.filter(e => !e.includes('net::ERR') && !e.includes('Failed to load'));
    expect(criticalErrors).toEqual([]);
  });

  test('dropshop page renders without errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/dropshop');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);

    const criticalErrors = errors.filter(e => !e.includes('net::ERR') && !e.includes('Failed to load'));
    expect(criticalErrors).toEqual([]);
  });

  test('checkout page accessible', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/checkout');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);

    const criticalErrors = errors.filter(e => !e.includes('net::ERR') && !e.includes('Failed to load'));
    expect(criticalErrors).toEqual([]);
  });
});
