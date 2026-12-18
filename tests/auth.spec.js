import { test, expect } from "./fixtures.js";
import { createHmac } from "node:crypto";
import dotenv from "dotenv";

dotenv.config({ path: "server/.env", override: false });

const attachScreenshot = async (page, testInfo, name) => {
    await testInfo.attach(name, {
        body: await page.screenshot({
            fullPage: true,
            animations: "disabled",
        }),
        contentType: "image/png",
    });
};

const createExpiredAccessToken = (userId) => {
    const encode = (value) =>
        Buffer.from(JSON.stringify(value)).toString("base64url");

    const header = encode({ alg: "HS256", typ: "JWT" });
    const now = Math.floor(Date.now() / 1000);
    const payload = encode({
        userId,
        iat: now - 120,
        exp: now - 60,
    });
    const unsignedToken = `${header}.${payload}`;
    const signature = createHmac("sha256", process.env.JWT_SECRET)
        .update(unsignedToken)
        .digest("base64url");

    return `${unsignedToken}.${signature}`;
};

test.describe("Đăng ký và đăng nhập", () => {
    test("ATC01 - Đăng ký tài khoản thành công", async ({ page }, testInfo) => {
        const testEmail = `playwright${Date.now()}@example.com`;

        await page.goto("/register");
        await page.getByTestId("register-name").fill("Playwright Tester");
        await page.getByTestId("register-email").fill(testEmail);
        await page.getByTestId("register-password").fill("Test123456");
        await page
            .getByTestId("register-confirm-password")
            .fill("Test123456");
        await page.getByTestId("register-submit").click();

        await expect(page.getByTestId("success-modal")).toBeVisible();
        await attachScreenshot(page, testInfo, "register-success");

        await page.getByTestId("success-confirm").click();
        await expect(page).toHaveURL(/\/login$/);
    });

    test("ATC02 - Không thể đăng ký bằng email đã tồn tại", async ({ page }, testInfo) => {
        await page.goto("/register");
        await page.getByTestId("register-name").fill("Existing User");
        await page.getByTestId("register-email").fill(process.env.TEST_EMAIL);
        await page.getByTestId("register-password").fill("Test123456");
        await page
            .getByTestId("register-confirm-password")
            .fill("Test123456");
        await page.getByTestId("register-submit").click();

        await expect(page.getByTestId("register-error")).toBeVisible();
        await attachScreenshot(page, testInfo, "register-duplicate-email");
    });

    test("ATC03 - Đăng nhập thành công và chuyển đến dashboard", async ({ page }, testInfo) => {
        await page.goto("/login");
        await page.getByTestId("login-email").fill(process.env.TEST_EMAIL);
        await page
            .getByTestId("login-password")
            .fill(process.env.TEST_PASSWORD);
        await page.getByTestId("login-submit").click();

        await expect(page.getByTestId("success-modal")).toBeVisible();
        await attachScreenshot(page, testInfo, "login-success");

        await page.getByTestId("success-confirm").click();
        await expect(page).toHaveURL(/\/dashboard/);
        await expect(page.getByTestId("dashboard-content")).toBeVisible();
    });

    test("ATC04 - Không thể đăng nhập bằng mật khẩu sai", async ({ page }, testInfo) => {
        await page.goto("/login");
        await page.getByTestId("login-email").fill(process.env.TEST_EMAIL);
        await page
            .getByTestId("login-password")
            .fill("WrongPassword123");
        await page.getByTestId("login-submit").click();

        await expect(page.getByTestId("login-error")).toBeVisible();
        await expect(page.getByTestId("login-error")).toHaveText(
            "Email hoặc mật khẩu không chính xác.",
        );
        await expect(page).toHaveURL(/\/login/);
        await attachScreenshot(page, testInfo, "login-invalid-password");
    });

    test("ATC16 - Không thể đăng nhập bằng email không tồn tại", async ({ page }, testInfo) => {
        await page.goto("/login");
        await page
            .getByTestId("login-email")
            .fill(`not-found-${Date.now()}@example.com`);
        await page.getByTestId("login-password").fill("Test123456");
        await page.getByTestId("login-submit").click();

        await expect(page.getByTestId("login-error")).toBeVisible();
        await expect(page.getByTestId("login-error")).toHaveText(
            "Email hoặc mật khẩu không chính xác.",
        );
        await expect(page).toHaveURL(/\/login/);
        await attachScreenshot(page, testInfo, "login-email-not-found");
    });
   
    test("ATC17 - Đăng xuất và không thể truy cập lại trang cần đăng nhập", async ({ page }, testInfo) => {
        // 1. Đăng nhập
        await page.goto("/login");
        await page.getByTestId("login-email").fill(process.env.TEST_EMAIL);
        await page.getByTestId("login-password").fill(process.env.TEST_PASSWORD);
        await page.getByTestId("login-submit").click();

        await expect(page.getByTestId("success-modal")).toBeVisible();
        await page.getByTestId("success-confirm").click();

        await expect(page).toHaveURL(/\/dashboard/);
        await expect(page.getByTestId("dashboard-content")).toBeVisible();

        // 2. Kiểm tra Token trước khi đăng xuất
        const tokenBefore = await page.evaluate(() =>
            localStorage.getItem("accessToken")
        );
        expect(tokenBefore).toBeTruthy();

        // 3. Đăng xuất
        await page.getByTestId("logout-button").click();

        await expect(page).toHaveURL(/\/login/);

        // 4. Kiểm tra Token đã bị xóa
        const tokenAfter = await page.evaluate(() =>
            localStorage.getItem("accessToken")
        );
        expect(tokenAfter).toBeNull();

        // 5. Chụp ảnh minh chứng đăng xuất
        await attachScreenshot(page, testInfo, "ATC17-logout-success");

        // 6. Truy cập lại Dashboard
        await page.goto("/dashboard");

        // 7. Kiểm tra bị chuyển về Login
        await expect(page).toHaveURL(/\/login/);

        // 8. Chụp ảnh minh chứng không thể truy cập Dashboard
        await attachScreenshot(page, testInfo, "ATC17-protected-route");
    });

    test("ATC18 - Sử dụng Access Token đã hết hạn để gọi API", async ({ request, page }, testInfo) => {
        const loginResponse = await request.post("http://localhost:3000/api/auth/login", {
            data: {
                email: process.env.TEST_EMAIL,
                password: process.env.TEST_PASSWORD,
            },
        });
        expect(loginResponse.ok()).toBeTruthy();

        const loginBody = await loginResponse.json();
        const validTokenPayload = JSON.parse(
            Buffer.from(loginBody.accessToken.split(".")[1], "base64url").toString()
        );
        const expiredToken = createExpiredAccessToken(validTokenPayload.userId);

        const response = await request.get("http://localhost:3000/api/auth/me", {
            headers: {
                Authorization: `Bearer ${expiredToken}`,
            },
        });
        const body = await response.json();

        expect(response.status()).toBe(401);
        expect(body).toEqual({
            code: "TOKEN_EXPIRED",
            error: "Your session has expired. Please log in again.",
        });

        await page.setContent(`
            <main style="font-family: Arial, sans-serif; padding: 24px">
                <h1>ATC18: Access Token đã hết hạn</h1>
                <p><strong>Endpoint:</strong> GET /api/auth/me</p>
                <p><strong>Kết quả:</strong> ${response.status()} Unauthorized</p>
                <pre style="background:#f4f4f4;padding:16px;border-radius:6px">${JSON.stringify(body, null, 2)}</pre>
            </main>
        `);
        await attachScreenshot(page, testInfo, "expired-access-token");
    });

    test("ATC19 - Gửi API với Token không hợp lệ hoặc sai định dạng", async ({ request, page }, testInfo) => {
        const invalidFormatResponse = await request.get(
            "http://localhost:3000/api/auth/me",
            {
                headers: {
                    Authorization: "Basic invalid-token",
                },
            },
        );
        const invalidFormatBody = await invalidFormatResponse.json();

        expect(invalidFormatResponse.status()).toBe(401);
        expect(invalidFormatBody).toEqual({
            code: "INVALID_TOKEN_FORMAT",
            error: "Invalid authorization header format",
        });

        const invalidTokenResponse = await request.get(
            "http://localhost:3000/api/auth/me",
            {
                headers: {
                    Authorization: "Bearer not-a-valid-jwt",
                },
            },
        );
        const invalidTokenBody = await invalidTokenResponse.json();

        expect(invalidTokenResponse.status()).toBe(401);
        expect(invalidTokenBody).toEqual({
            code: "INVALID_TOKEN",
            error: "Invalid authentication token.",
        });

        await page.setContent(`
            <main style="font-family: Arial, sans-serif; padding: 24px">
                <h1>ATC19: Token không hợp lệ hoặc sai định dạng</h1>
                <p><strong>Endpoint:</strong> GET /api/auth/me</p>
                <h2>Sai định dạng Authorization</h2>
                <pre style="background:#f4f4f4;padding:16px;border-radius:6px">${JSON.stringify(invalidFormatBody, null, 2)}</pre>
                <h2>Access Token không hợp lệ</h2>
                <pre style="background:#f4f4f4;padding:16px;border-radius:6px">${JSON.stringify(invalidTokenBody, null, 2)}</pre>
            </main>
        `);
        await attachScreenshot(page, testInfo, "invalid-access-token");
    });

});


