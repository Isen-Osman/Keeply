import { expect, test } from '@playwright/test';
import { mockApi } from './support/mock-api';

type Product = {
  id: string;
  name: string;
  store: string;
  price: number;
  purchaseDate: string;
  warrantyMonths: number;
  warrantyExpirationDate: string;
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('token', 'e2e-token'));
});

test('lists, filters and creates products', async ({ page }) => {
  let products: Product[] = [
    { id: 'p1', name: 'MacBook Pro', store: 'Apple', price: 2400, purchaseDate: '2026-01-10', warrantyMonths: 24, warrantyExpirationDate: '2028-01-10' },
    { id: 'p2', name: 'Espresso Machine', store: 'HomeShop', price: 450, purchaseDate: '2026-02-01', warrantyMonths: 12, warrantyExpirationDate: '2027-02-01' },
  ];

  await mockApi(page, {
    'GET /products': () => ({ body: products }),
    'GET /documents': () => ({ body: [] }),
    'GET /claims': () => ({ body: [] }),
    'POST /products': route => {
      const body = route.request().postDataJSON();
      const created: Product = { id: 'p3', ...body, warrantyExpirationDate: '2028-03-01' };
      products = [created, ...products];
      return { status: 201, body: created };
    },
  });

  await page.goto('/products');

  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
  await expect(page.getByText('MacBook Pro')).toBeVisible();
  await expect(page.getByText('Espresso Machine')).toBeVisible();

  const search = page.getByPlaceholder('Search by name or store...');
  await search.fill('macbook');
  await expect(page.getByText('MacBook Pro')).toBeVisible();
  await expect(page.getByText('Espresso Machine')).toBeHidden();

  await search.fill('');
  await page.getByRole('button', { name: 'Add product' }).first().click();

  const dialog = page.getByRole('dialog', { name: /Add a product/i });
  await expect(dialog).toBeVisible();
  await dialog.getByPlaceholder('Name').fill('Smart TV');
  await dialog.getByPlaceholder('Store').fill('Electro');
  await dialog.getByPlaceholder('Price').fill('1200');
  await dialog.getByPlaceholder('Months').fill('24');
  await dialog.getByRole('button', { name: 'Add product' }).click();

  await expect(page.getByText('Smart TV')).toBeVisible();
  await expect(page.getByText('Product added.')).toBeVisible();
});
