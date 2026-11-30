import { test, expect } from '@playwright/test';

const WEB = 'http://localhost:5173';       // địa chỉ Frontend
const API = 'http://localhost:3000/api';   // địa chỉ API
const PROJECT_PATH = '/projects/9';        // đường dẫn trang Project thật
const API_PATH = '/projects';              // API cần đăng nhập, dùng GET

test('TC14: truy cập trang Project khi chưa đăng nhập', async ({ page }) => {
  await page.goto(WEB + PROJECT_PATH);
  await expect(page).toHaveURL(/login/);
  await page.screenshot({ path: 'evidence/tc14.png' });
});

test('TC15: gọi API không có token', async ({ request, page }) => {
  const res = await request.get(API + API_PATH);
  const status = res.status();
  const body = await res.text();
  console.log('GET', API + API_PATH, '->', status, body);

  expect(status).toBe(401);

  await page.setContent(`
    <main style="font-family: Arial, sans-serif; padding: 24px">
      <h1>TC15: gọi API không có token</h1>
      <p><strong>Endpoint:</strong> GET ${API + API_PATH}</p>
      <p><strong>Kết quả:</strong> ${status} Unauthorized</p>
      <pre style="background:#f4f4f4;padding:16px;border-radius:6px">${body}</pre>
    </main>
  `);
  await page.screenshot({ path: 'evidence/tc15.png', fullPage: true });
});