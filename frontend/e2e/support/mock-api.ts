import { Page, Route } from '@playwright/test';

export type MockResult = { status?: number; body?: unknown };
export type MockHandler = (route: Route) => MockResult | Promise<MockResult>;

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
  'access-control-allow-headers': '*',
};

export async function mockApi(page: Page, handlers: Record<string, MockHandler>) {
  await page.route('**/api/**', async route => {
    const req = route.request();

    if (req.method() === 'OPTIONS') {
      await route.fulfill({ status: 204, headers: CORS });
      return;
    }

    const path = new URL(req.url()).pathname.replace(/^\/api/, '');
    const handler = handlers[`${req.method()} ${path}`];
    const result = handler ? await handler(route) : { body: [] };

    await route.fulfill({
      status: result.status ?? 200,
      headers: { ...CORS, 'content-type': 'application/json' },
      body: typeof result.body === 'string' ? result.body : JSON.stringify(result.body ?? null),
    });
  });
}
