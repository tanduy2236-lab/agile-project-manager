import { test, expect } from "./fixtures.js";

test("ATC26 - completed projects are read-only and can be reopened by the owner", async ({
    request,
    page,
}, testInfo) => {
    const apiBase = "http://localhost:3000/api";
    const loginResponse = await request.post(
        `${apiBase}/auth/login`,
        {
            data: {
                email: process.env.TEST_EMAIL,
                password: process.env.TEST_PASSWORD,
            },
        }
    );
    expect(loginResponse.ok()).toBeTruthy();

    const { accessToken } = await loginResponse.json();
    const headers = {
        Authorization: `Bearer ${accessToken}`,
    };
    const createResponse = await request.post(
        `${apiBase}/projects`,
        {
            headers,
            data: {
                name: `Completion test ${Date.now()}`,
                description: "Playwright project completion test",
            },
        }
    );
    expect(createResponse.status()).toBe(201);
    const { project } = await createResponse.json();
    let projectExists = true;

    try {
        const boardResponse = await request.get(
            `${apiBase}/projects/${project.id}/board`,
            { headers }
        );
        expect(boardResponse.status()).toBe(200);
        const columns = await boardResponse.json();
        const taskColumn = columns.find(
            (column) => column.statusKey === "TODO"
        );
        expect(taskColumn).toBeTruthy();

        const taskResponse = await request.post(`${apiBase}/tasks`, {
            headers,
            data: {
                projectId: project.id,
                columnId: taskColumn.id,
                title: "Task locked after completion",
            },
        });
        expect(taskResponse.status()).toBe(201);
        const task = await taskResponse.json();

        const completeResponse = await request.patch(
            `${apiBase}/projects/${project.id}/complete`,
            { headers }
        );
        expect(completeResponse.status()).toBe(200);
        expect((await completeResponse.json()).project.status).toBe(
            "COMPLETED"
        );

        await page.goto("/login");
        await page.getByTestId("login-email").fill(process.env.TEST_EMAIL);
        await page
            .getByTestId("login-password")
            .fill(process.env.TEST_PASSWORD);
        await page.getByTestId("login-submit").click();
        await expect(page.getByTestId("success-modal")).toBeVisible();
        await page.getByTestId("success-confirm").click();
        await page.waitForURL("**/dashboard");

        await page.goto(`/projects/${project.id}`);
        await expect(
            page.getByText(
                "Dự án đã hoàn thành và hiện ở chế độ chỉ đọc. Chỉ Owner mới có thể mở lại dự án.",
                { exact: true }
            )
        ).toBeVisible();
        await page.screenshot({
            path: "evidence/tc26a.png",
            fullPage: true,
            animations: "disabled",
        });
        await testInfo.attach("ATC26-completed-read-only", {
            path: "evidence/tc26a.png",
            contentType: "image/png",
        });

        const updateResponse = await request.put(
            `${apiBase}/projects/${project.id}`,
            {
                headers,
                data: {
                    name: "Should not be editable",
                    description: "Completed project",
                },
            }
        );
        expect(updateResponse.status()).toBe(409);

        const createSprintResponse = await request.post(
            `${apiBase}/projects/${project.id}/sprints`,
            {
                headers,
                data: { name: "Blocked sprint" },
            }
        );
        expect(createSprintResponse.status()).toBe(409);

        const createColumnResponse = await request.post(
            `${apiBase}/projects/${project.id}/columns`,
            {
                headers,
                data: { name: "Blocked column" },
            }
        );
        expect(createColumnResponse.status()).toBe(409);

        const createBacklogResponse = await request.post(
            `${apiBase}/projects/${project.id}/backlog`,
            {
                headers,
                data: { title: "Blocked backlog item" },
            }
        );
        expect(createBacklogResponse.status()).toBe(409);

        const updateTaskResponse = await request.put(
            `${apiBase}/tasks/${task.id}`,
            {
                headers,
                data: {
                    title: "Should not be editable",
                    version: task.version,
                },
            }
        );
        expect(updateTaskResponse.status()).toBe(409);

        const createCommentResponse = await request.post(
            `${apiBase}/tasks/${task.id}/comments`,
            {
                headers,
                data: { content: "This should be rejected" },
            }
        );
        expect(createCommentResponse.status()).toBe(409);

        const addMemberResponse = await request.post(
            `${apiBase}/projects/${project.id}/members`,
            {
                headers,
                data: {
                    email: "not-looked-up@example.invalid",
                    role: "MEMBER",
                },
            }
        );
        expect(addMemberResponse.status()).toBe(409);

        const createFolderResponse = await request.post(
            `${apiBase}/projects/${project.id}/document-folders`,
            {
                headers,
                data: { name: "Blocked folder" },
            }
        );
        expect(createFolderResponse.status()).toBe(409);

        const createAutomationResponse = await request.post(
            `${apiBase}/projects/${project.id}/automations`,
            {
                headers,
                data: {
                    name: "Blocked automation",
                    trigger: "TASK_STATUS_CHANGED",
                    action: "CREATE_ACTIVITY",
                },
            }
        );
        expect(createAutomationResponse.status()).toBe(409);

        const uploadDocumentResponse = await request.post(
            `${apiBase}/projects/${project.id}/documents`,
            { headers }
        );
        expect(uploadDocumentResponse.status()).toBe(409);

        const reopenResponse = await request.patch(
            `${apiBase}/projects/${project.id}/reopen`,
            { headers }
        );
        expect(reopenResponse.status()).toBe(200);
        expect((await reopenResponse.json()).project.status).toBe(
            "ACTIVE"
        );

        await page.reload();
        await expect(
            page.getByText("Dự án đã hoàn thành", { exact: false })
        ).not.toBeVisible();
        await expect(page).toHaveURL(new RegExp(`/projects/${project.id}$`));
        await page.screenshot({
            path: "evidence/tc26b.png",
            fullPage: true,
            animations: "disabled",
        });
        await testInfo.attach("ATC26-reopened-active", {
            path: "evidence/tc26b.png",
            contentType: "image/png",
        });

        const updateAfterReopenResponse = await request.put(
            `${apiBase}/projects/${project.id}`,
            {
                headers,
                data: {
                    name: "Reopened project",
                    description: "Editing is allowed again",
                },
            }
        );
        expect(updateAfterReopenResponse.status()).toBe(200);

        const completeAgainResponse = await request.patch(
            `${apiBase}/projects/${project.id}/complete`,
            { headers }
        );
        expect(completeAgainResponse.status()).toBe(200);

        const deleteCompletedResponse = await request.delete(
            `${apiBase}/projects/${project.id}`,
            { headers }
        );
        expect(deleteCompletedResponse.status()).toBe(200);
        projectExists = false;
    } finally {
        if (projectExists) {
            await request.delete(`${apiBase}/projects/${project.id}`, {
                headers,
            });
        }
    }
});
