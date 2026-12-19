import { test, expect } from "./fixtures.js";

const WEB = 'http://localhost:5173';       // địa chỉ Frontend
const API = 'http://localhost:3000/api';   // địa chỉ API
const PROJECT_PATH = '/projects/9';        // đường dẫn trang Project thật
const API_PATH = '/projects';              // API cần đăng nhập, dùng GET

test('ATC07: truy cập trang Project khi chưa đăng nhập', async ({ page }) => {
  await page.goto(WEB + PROJECT_PATH);
  await expect(page).toHaveURL(/login/);
  await page.screenshot({ path: 'evidence/tc07.png' });
});

test('ATC08: gọi API không có token', async ({ request, page }) => {
  const res = await request.get(API + API_PATH);
  const status = res.status();
  const body = await res.text();
  console.log('GET', API + API_PATH, '->', status, body);

  expect(status).toBe(401);

  await page.setContent(`
    <main style="font-family: Arial, sans-serif; padding: 24px">
      <h1>ATC08: gọi API không có token</h1>
      <p><strong>Endpoint:</strong> GET ${API + API_PATH}</p>
      <p><strong>Kết quả:</strong> ${status} Unauthorized</p>
      <pre style="background:#f4f4f4;padding:16px;border-radius:6px">${body}</pre>
    </main>
  `);
  await page.screenshot({ path: 'evidence/tc08.png', fullPage: true });
});

const login = async (page) => {
  await page.goto("/login");
  await page.getByTestId("login-email").fill(process.env.TEST_EMAIL);
  await page.getByTestId("login-password").fill(process.env.TEST_PASSWORD);
  await page.getByTestId("login-submit").click();
  await expect(page.getByTestId("success-modal")).toBeVisible();
  await page.getByTestId("success-confirm").click();
  await expect(page).toHaveURL(/\/dashboard/);
};

const attachScreenshot = async (page, testInfo, name) => {
  await page.screenshot({
    path: `evidence/${name}.png`,
    fullPage: true,
    animations: "disabled",
  });
  await testInfo.attach(name, {
    body: await page.screenshot({
      fullPage: true,
      animations: "disabled",
    }),
    contentType: "image/png",
  });
};

test("ATC22 - Truy cập một URL không tồn tại", async ({ page }, testInfo) => {
  await page.goto("/url-khong-ton-tai-123456");

  await expect(page).toHaveURL(/\/url-khong-ton-tai-123456$/);
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
  await expect(page.getByText("Không tìm thấy trang")).toBeVisible();
  await expect(page.getByText("Trang bạn đang tìm kiếm không tồn tại")).toBeVisible();

  await attachScreenshot(page, testInfo, "ATC22-not-found-url");
});

test("ATC23 - Ngắt kết nối Internet rồi thực hiện thao tác gọi API", async ({ page }, testInfo) => {
  await login(page);
  await page.goto("/projects");
  await expect(page.getByTestId("project-page")).toBeVisible();

  await page.context().setOffline(true);

  await page.getByTestId("create-project-button").click();
  await expect(page).toHaveURL(/\/projects\/create$/);
  await page.getByTestId("project-name").fill(`Offline Project ${Date.now()}`);
  await page
    .getByTestId("project-description")
    .fill("Kiểm tra thao tác gọi API khi mất Internet");
  await page.getByTestId("project-submit").click();

  await expect(
    page.getByText(
      "Không có kết nối Internet. Vui lòng kiểm tra mạng của bạn.",
    ),
  ).toBeVisible();

  await attachScreenshot(page, testInfo, "ATC23-offline-api-operation");
  await page.context().setOffline(false);
});

test("ATC24 - Khôi phục Internet sau khi mất kết nối", async ({ page }, testInfo) => {
  await login(page);

  await page.context().setOffline(true);
  await expect(
    page.getByText(
      "Không có kết nối Internet. Vui lòng kiểm tra mạng của bạn.",
    ),
  ).toBeVisible();

  await page.context().setOffline(false);
  await expect(
    page.getByText("Kết nối Internet đã được khôi phục."),
  ).toBeVisible();

  await page.goto("/projects");
  await expect(page.getByTestId("project-page")).toBeVisible();

  await attachScreenshot(page, testInfo, "ATC24-network-restored");
});

test("ATC25 - Upload tài liệu với định dạng hoặc dung lượng không được hỗ trợ", async ({
  request,
  page,
}, testInfo) => {
  const loginResponse = await request.post(`${API}/auth/login`, {
    data: {
      email: process.env.TEST_EMAIL,
      password: process.env.TEST_PASSWORD,
    },
  });
  expect(loginResponse.ok()).toBeTruthy();
  const loginBody = await loginResponse.json();
  const headers = {
    Authorization: `Bearer ${loginBody.accessToken}`,
  };

  const projectResponse = await request.post(`${API}/projects`, {
    headers,
    data: {
      name: `Document validation ${Date.now()}`,
      description: "Kiểm tra upload tài liệu",
    },
  });
  expect(projectResponse.status()).toBe(201);
  const projectBody = await projectResponse.json();
  const projectId = projectBody.project.id;

  try {
    const unsupportedResponse = await request.post(
      `${API}/projects/${projectId}/documents`,
      {
        headers,
        multipart: {
          name: "Tài liệu định dạng không hỗ trợ",
          file: {
            name: "unsupported.exe",
            mimeType: "application/x-msdownload",
            buffer: Buffer.from("unsupported executable"),
          },
        },
      },
    );
    const unsupportedBody = await unsupportedResponse.json();
    expect(unsupportedResponse.status()).toBe(400);
    expect(unsupportedBody.message).toBe("File type is not supported.");

    const oversizedResponse = await request.post(
      `${API}/projects/${projectId}/documents`,
      {
        headers,
        multipart: {
          name: "Tài liệu vượt dung lượng",
          file: {
            name: "oversized.txt",
            mimeType: "text/plain",
            buffer: Buffer.alloc(20 * 1024 * 1024 + 1),
          },
        },
      },
    );
    const oversizedBody = await oversizedResponse.json();
    expect(oversizedResponse.status()).toBe(413);
    expect(oversizedBody.message).toBe(
      "File size must be 20 MB or smaller",
    );

    await page.setContent(`
      <main style="font-family: Arial, sans-serif; padding: 24px">
        <h1>Upload tài liệu không được hỗ trợ</h1>
        <section>
          <h2>Định dạng không hỗ trợ</h2>
          <p><strong>Kết quả:</strong> ${unsupportedResponse.status()}</p>
          <pre style="background:#f4f4f4;padding:16px">${JSON.stringify(unsupportedBody, null, 2)}</pre>
        </section>
        <section>
          <h2>Dung lượng vượt 20 MB</h2>
          <p><strong>Kết quả:</strong> ${oversizedResponse.status()}</p>
          <pre style="background:#f4f4f4;padding:16px">${JSON.stringify(oversizedBody, null, 2)}</pre>
        </section>
      </main>
    `);
    await attachScreenshot(
      page,
      testInfo,
      "unsupported-document-upload",
    );
  } finally {
    await request.delete(`${API}/projects/${projectId}`, { headers });
  }
});