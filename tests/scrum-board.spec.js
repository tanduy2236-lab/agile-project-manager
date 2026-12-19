
import { test, expect } from "./fixtures.js";

test("ATC06 - Scrum Board: tạo, di chuyển và xóa Task", async ({ request, page }) => {
    test.setTimeout(60000);
    const taskName = `Playwright Test Task ${Date.now()}`;
    const apiBase = "http://localhost:3000/api";
    const loginResponse = await request.post(`${apiBase}/auth/login`, {
        data: {
            email: process.env.TEST_EMAIL,
            password: process.env.TEST_PASSWORD,
        },
    });
    expect(loginResponse.ok()).toBeTruthy();
    const { accessToken } = await loginResponse.json();
    const headers = { Authorization: `Bearer ${accessToken}` };
    const createProjectResponse = await request.post(`${apiBase}/projects`, {
        headers,
        data: {
            name: `Scrum Board test ${Date.now()}`,
            description: "Playwright scrum board test",
        },
    });
    expect(createProjectResponse.status()).toBe(201);
    const { project } = await createProjectResponse.json();
    const projectId = project.id;

    page.on("pageerror", error => {
        console.log("PAGE ERROR:", error.message);
    });

    page.on("console", message => {
        if (message.type() === "error") {
            console.log("CONSOLE ERROR:", message.text());
        }
    });

    await page.goto("/login");
    await page.getByTestId("login-email").fill(process.env.TEST_EMAIL);
    await page.getByTestId("login-password").fill(process.env.TEST_PASSWORD);
    await page.getByTestId("login-submit").click();
    await expect(page.getByTestId("success-modal")).toBeVisible();
    await page.getByTestId("success-confirm").click();
    await page.waitForURL("**/dashboard");
    await expect(page.getByTestId("dashboard-content")).toBeVisible();

    await page.goto("/projects");
    await expect(page.getByTestId("project-page")).toBeVisible();
    await page.goto(`/projects/${projectId}`);
    await page.waitForURL(`**/projects/${projectId}`);
    await page.getByTestId("open-scrum-board").click();
    await page.waitForURL(`**/projects/${projectId}/board`);

    const todoColumn = page.getByTestId("column-to-do");
    const progressColumn = page.getByTestId("column-in-progress");
    const progressDropzone = page.getByTestId("column-in-progress-dropzone");
    await expect(todoColumn).toBeVisible({ timeout: 15000 });
    await expect(progressColumn).toBeVisible({ timeout: 15000 });
    await expect(progressDropzone).toBeVisible();

    await page.getByTestId("add-task-to-do").click();
    await expect(page.getByTestId("task-title")).toBeVisible();
    await page.getByTestId("task-title").fill(taskName);
    await page.getByTestId("save-task").click();

    const taskCard = todoColumn
        .getByTestId("task-card")
        .filter({ hasText: taskName });
    await expect(taskCard).toBeVisible({ timeout: 15000 });

    const moveResult = await page.evaluate(async ({ projectId, taskName }) => {
        const token = localStorage.getItem("accessToken");
        const headers = {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        };
        const boardResponse = await fetch(
            `http://localhost:3000/api/projects/${projectId}/board`,
            { headers }
        );
        const board = await boardResponse.json();
        const sourceColumn = board.find((column) =>
            column.tasks?.some((task) => task.title === taskName)
        );
        const targetColumn = board.find(
            (column) => column.name === "In Progress"
        );
        const task = sourceColumn?.tasks?.find(
            (item) => item.title === taskName
        );
        if (!task || !targetColumn) {
            return { success: false };
        }
        const moveResponse = await fetch(
            `http://localhost:3000/api/tasks/${task.id}/move`,
            {
                method: "PATCH",
                headers,
                body: JSON.stringify({
                    columnId: targetColumn.id,
                    position: targetColumn.tasks?.length || 0,
                    version: task.version,
                }),
            }
        );
        return {
            success: moveResponse.ok,
            status: moveResponse.status,
        };
    }, { projectId, taskName });
    expect(moveResult.success).toBe(true);

    const movedTask = progressColumn
        .getByTestId("task-card")
        .filter({ hasText: taskName });
    await expect(movedTask).toBeVisible({ timeout: 10000 });

    await page.reload();
    const reloadedProgressColumn = page.getByTestId("column-in-progress");
    await expect(
        reloadedProgressColumn
            .getByTestId("task-card")
            .filter({ hasText: taskName })
    ).toBeVisible({ timeout: 10000 });

    await reloadedProgressColumn
        .getByTestId("task-card")
        .filter({ hasText: taskName })
        .getByRole("button", { name: "Open" })
        .click();
    await expect(page.getByText(taskName, { exact: true }).last()).toBeVisible();
    await page.getByRole("button", { name: "Xóa", exact: true }).last().click();
    await expect(page.getByText("Delete Task", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Delete", exact: true }).last().click();
    await expect(
        reloadedProgressColumn
            .getByTestId("task-card")
            .filter({ hasText: taskName })
    ).toHaveCount(0);

    await request.delete(`${apiBase}/projects/${projectId}`, { headers });
});
