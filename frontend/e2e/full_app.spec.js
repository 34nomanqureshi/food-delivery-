import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { name: 'desktop-1920', width: 1920, height: 1080 },
  { name: 'laptop-1366', width: 1366, height: 768 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'mobile-430', width: 430, height: 932 },
  { name: 'mobile-375', width: 375, height: 812 },
];

test.describe('CraveDash E2E & Responsive Verification', () => {
  test('public routes render live backend data with zero horizontal overflow across 5 viewports', async ({ page }) => {
    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');
      await expect(page.getByText(/Craving something delicious/i)).toBeVisible();
      await expect(page.getByText('Spice Route E2E').first()).toBeVisible();

      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(overflow, `Horizontal overflow detected at ${vp.name}`).toBe(false);
    }

    await page.goto('/about');
    await expect(page.getByText(/About CraveDash/i)).toBeVisible();

    await page.goto('/contact');
    await expect(page.getByRole('heading', { name: 'Contact Support' })).toBeVisible();

    await page.goto('/restaurants');
    await expect(page.getByText('Spice Route E2E').first()).toBeVisible();

    expect(consoleErrors).toHaveLength(0);
  });

  test('full-stack customer register -> login -> browse -> cart -> coupon -> checkout -> order -> RBAC', async ({ page }) => {
    const uniqueEmail = `e2e_${Date.now()}@example.com`;
    const uniquePhone = `98${String(Date.now()).slice(-8)}`;

    await page.goto('/register');
    await page.fill('input[name="full_name"]', 'Playwright Customer');
    await page.fill('input[name="email"]', uniqueEmail);
    await page.fill('input[name="phone"]', uniquePhone);
    await page.fill('input[name="password"]', 'StrongPass123!');
    await page.fill('input[name="confirm_password"]', 'StrongPass123!');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole('heading', { name: /Customer Login/i })).toBeVisible();

    await page.fill('input[name="email"]', uniqueEmail);
    await page.fill('input[name="password"]', 'StrongPass123!');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/customer\/dashboard/);
    await expect(page.getByRole('heading', { name: /Welcome back/i })).toBeVisible();

    // Browse customer restaurants -> open Spice Route E2E -> add dish to cart
    await page.goto('/customer/restaurants');
    await page.getByText('Spice Route E2E').first().click();
    await expect(page.getByText('Hyderabadi E2E Biryani')).toBeVisible();
    await page.getByRole('button', { name: /add/i }).first().click();

    // Go to Cart & apply coupon E2E50
    await page.goto('/customer/cart');
    await expect(page.getByText('Hyderabadi E2E Biryani')).toBeVisible();
    await page.fill('input[placeholder="Enter coupon code"]', 'E2E50');
    await page.getByRole('button', { name: /apply/i }).click();
    await expect(page.getByText(/Applied: E2E50/i)).toBeVisible();

    // Proceed to Checkout -> add address -> place COD order
    await page.getByRole('button', { name: /proceed to checkout/i }).click();
    await expect(page).toHaveURL(/\/customer\/checkout/);

    await page.getByRole('button', { name: /add new address/i }).click();
    await page.fill('input[name="address_line_1"]', '42 Indiranagar 12th Main');
    await page.fill('input[name="city"]', 'Bengaluru');
    await page.fill('input[name="state"]', 'Karnataka');
    await page.fill('input[name="pincode"]', '560038');
    await page.getByRole('button', { name: /save address/i }).click();

    await expect(page.getByText('42 Indiranagar 12th Main')).toBeVisible();
    await page.getByText(/Cash on Delivery/i).click();
    await page.getByRole('button', { name: /place order/i }).click();

    await expect(page).toHaveURL(/\/customer\/payment\/\d+/);
    await page.getByRole('button', { name: /confirm cash on delivery/i }).click();
    await expect(page).toHaveURL(/\/customer\/order-confirmation\/\d+/);
    await expect(page.getByText(/Order Confirmed!/i)).toBeVisible();

    // Verify customer is blocked from admin panel via RoleBasedRoute
    await page.goto('/admin/dashboard');
    await expect(page.getByText(/Access Forbidden/i)).toBeVisible();
  });
});
