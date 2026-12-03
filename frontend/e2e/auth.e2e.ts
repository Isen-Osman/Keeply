import { expect, test } from '@playwright/test';
import { mockApi } from './support/mock-api';

test.describe('authentication', () => {
  test('guest sees the landing page and can log in', async ({ page }) => {
    await mockApi(page, {
      'POST /auth/login': () => ({ body: { token: 'e2e-token', refreshToken: 'e2e-refresh' } }),
      'GET /dashboard/summary': () => ({
        body: {
          totalProducts: 3,
          activeWarranties: 2,
          expiringWarranties: 1,
          expiredWarranties: 0,
          openClaims: 1,
          totalDocuments: 0,
        },
      }),
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Every warranty/i })).toBeVisible();
    await page.getByRole('link', { name: 'Sign in' }).first().click();

    await page.getByPlaceholder('you@example.com').fill('demo@keeply.app');
    await page.getByPlaceholder('Password').fill('Password123!');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
    await expect(page.getByText('Active warranties')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible();
  });

  test('shows an error for invalid credentials', async ({ page }) => {
    await mockApi(page, {
      'POST /auth/login': () => ({ status: 401, body: {} }),
    });

    await page.goto('/login');
    await page.getByPlaceholder('you@example.com').fill('demo@keeply.app');
    await page.getByPlaceholder('Password').fill('wrong-password');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByText('Login failed')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });
});
