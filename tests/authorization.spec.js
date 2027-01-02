import { test, expect } from "./fixtures.js";

const API = "http://localhost:3000/api";
const WEB = "http://localhost:5173";

const attachAuthorizationScreenshot = async (page, testInfo, name) => {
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

const attachApiEvidence = async (
    page,
    testInfo,
    name,
    title,
    method,
    url,
    status,
    body,
) => {
    await page.setContent(`
        <main style="font-family: Arial, sans-serif; padding: 24px">
            <h1>${title}</h1>
            <p><strong>Request:</strong> ${method} ${url}</p>
            <p><strong>Result:</strong> ${status}</p>
            <pre style="background:#f4f4f4;padding:16px;border-radius:6px">${JSON.stringify(body, null, 2)}</pre>
        </main>
    `);
    await testInfo.attach(`${name}-response`, {
        body: Buffer.from(JSON.stringify({
            request: `${method} ${url}`,
            status,
            body,
        }, null, 2)),
        contentType: "application/json",
    });
    await attachAuthorizationScreenshot(page, testInfo, `${name}-screenshot`);
};

const login = async (request, email, password) => {
    const response = await request.post(`${API}/auth/login`, {
        data: { email, password },
    });
    expect(response.ok()).toBeTruthy();
    return response.json();
};

const register = async (request, label) => {
    const email = `${label}-${Date.now()}-${Math.random()}@example.com`;
    const password = "Test123456";
    const response = await request.post(`${API}/auth/register`, {
        data: { name: `Test ${label}`, email, password },
    });
    expect(response.status()).toBe(201);
    return { email, password };
};

const createProject = async (request, token, name) => {
    const response = await request.post(`${API}/projects`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { name, description: "Authorization Playwright test" },
    });
    expect(response.status()).toBe(201);
    const body = await response.json();
    return body.project;
};

const deleteProject = async (request, token, projectId) => {
    await request.delete(`${API}/projects/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
    });
};

const getTodoColumn = async (request, token, projectId) => {
    const response = await request.get(
        `${API}/projects/${projectId}/board`,
        { headers: { Authorization: `Bearer ${token}` } },
    );
    expect(response.status()).toBe(200);
    const board = await response.json();
    const column = board.find((item) => item.statusKey === "TODO");
    expect(column).toBeTruthy();
    return column;
};

const createTask = async (request, token, projectId, title) => {
    const column = await getTodoColumn(request, token, projectId);
    const response = await request.post(`${API}/tasks`, {
        headers: { Authorization: `Bearer ${token}` },
        data: {
            projectId,
            columnId: column.id,
            title,
            description: "Authorization test task",
        },
    });
    expect(response.status()).toBe(201);
    return response.json();
};

const addMember = async (request, token, projectId, email, role) => {
    const response = await request.post(
        `${API}/projects/${projectId}/members`,
        {
            headers: { Authorization: `Bearer ${token}` },
            data: { email, role },
        },
    );
    expect(response.status()).toBe(201);
    return response.json();
};

test.describe("Phân quyền và dữ liệu Project", () => {
    test("ATC13 - Tài khoản không thuộc Project truy cập trực tiếp URL Project", async ({
        request,
        page,
    }, testInfo) => {
        const owner = await login(
            request,
            process.env.TEST_EMAIL,
            process.env.TEST_PASSWORD,
        );
        const outsider = await register(request, "outsider");
        const outsiderLogin = await login(
            request,
            outsider.email,
            outsider.password,
        );
        const project = await createProject(
            request,
            owner.accessToken,
            `Outsider URL ${Date.now()}`,
        );

        try {
            const apiResponse = await request.get(
                `${API}/projects/${project.id}`,
                {
                    headers: {
                        Authorization: `Bearer ${outsiderLogin.accessToken}`,
                    },
                },
            );
            expect(apiResponse.status()).toBe(403);
            const apiBody = await apiResponse.json();
            expect(apiBody).toEqual({
                error: "You are not a member of this project.",
            });

            await page.goto("/login");
            await page.getByTestId("login-email").fill(outsider.email);
            await page.getByTestId("login-password").fill(outsider.password);
            await page.getByTestId("login-submit").click();
            await expect(page.getByTestId("success-modal")).toBeVisible();
            await page.getByTestId("success-confirm").click();
            await page.goto(`${WEB}/projects/${project.id}`);
            await expect(page).toHaveURL(/\/403$/);
            await attachAuthorizationScreenshot(page, testInfo, "tc13a");
            await attachApiEvidence(
                page,
                testInfo,
                "tc13b",
                "ATC13: Truy cập trực tiếp URL Project không thuộc tài khoản",
                "GET",
                `/api/projects/${project.id}`,
                apiResponse.status(),
                apiBody,
            );
        } finally {
            await deleteProject(request, owner.accessToken, project.id);
        }
    });

    test("ATC14 - Gửi API lấy thông tin Project của người khác bằng Token hợp lệ", async ({
        request,
        page,
    }, testInfo) => {
        const owner = await login(
            request,
            process.env.TEST_EMAIL,
            process.env.TEST_PASSWORD,
        );
        const outsider = await register(request, "other-project");
        const outsiderLogin = await login(
            request,
            outsider.email,
            outsider.password,
        );
        const project = await createProject(
            request,
            owner.accessToken,
            `Private project ${Date.now()}`,
        );

        try {
            const response = await request.get(
                `${API}/projects/${project.id}`,
                {
                    headers: {
                        Authorization: `Bearer ${outsiderLogin.accessToken}`,
                    },
                },
            );
            expect(response.status()).toBe(403);
            const body = await response.json();
            expect(body).toEqual({
                error: "You are not a member of this project.",
            });
            await attachApiEvidence(
                page,
                testInfo,
                "tc14",
                "ATC14: Lấy thông tin Project của người khác bằng Token hợp lệ",
                "GET",
                `/api/projects/${project.id}`,
                response.status(),
                body,
            );
        } finally {
            await deleteProject(request, owner.accessToken, project.id);
        }
    });

    test("ATC15 - MEMBER gọi trực tiếp API xóa Task", async ({
        request,
        page,
    }, testInfo) => {
        const owner = await login(
            request,
            process.env.TEST_EMAIL,
            process.env.TEST_PASSWORD,
        );
        const member = await register(request, "member-delete");
        const memberLogin = await login(
            request,
            member.email,
            member.password,
        );
        const project = await createProject(
            request,
            owner.accessToken,
            `Member delete ${Date.now()}`,
        );

        try {
            await addMember(
                request,
                owner.accessToken,
                project.id,
                member.email,
                "MEMBER",
            );
            const task = await createTask(
                request,
                owner.accessToken,
                project.id,
                "Task protected from MEMBER deletion",
            );
            const response = await request.delete(`${API}/tasks/${task.id}`, {
                headers: { Authorization: `Bearer ${memberLogin.accessToken}` },
            });
            expect(response.status()).toBe(403);
            const body = await response.json();
            expect(body).toEqual({
                message: "You do not have permission to perform this action.",
            });
            await attachApiEvidence(
                page,
                testInfo,
                "tc11",
                "ATC15: MEMBER gọi API xóa Task",
                "DELETE",
                `/api/tasks/${task.id}`,
                response.status(),
                body,
            );
        } finally {
            await deleteProject(request, owner.accessToken, project.id);
        }
    });

    test("ATC16 - ADMIN thực hiện thao tác chỉ dành cho OWNER", async ({
        request,
        page,
    }, testInfo) => {
        const owner = await login(
            request,
            process.env.TEST_EMAIL,
            process.env.TEST_PASSWORD,
        );
        const admin = await register(request, "admin-owner-action");
        const adminLogin = await login(
            request,
            admin.email,
            admin.password,
        );
        const project = await createProject(
            request,
            owner.accessToken,
            `Admin owner action ${Date.now()}`,
        );

        try {
            await addMember(
                request,
                owner.accessToken,
                project.id,
                admin.email,
                "ADMIN",
            );
            const response = await request.delete(
                `${API}/projects/${project.id}`,
                {
                    headers: {
                        Authorization: `Bearer ${adminLogin.accessToken}`,
                    },
                },
            );
            expect(response.status()).toBe(403);
            const body = await response.json();
            expect(body).toEqual({
                error: "You do not have permission to perform this action.",
            });
            await attachApiEvidence(
                page,
                testInfo,
                "tc16",
                "ATC16: ADMIN thực hiện thao tác chỉ dành cho OWNER",
                "DELETE",
                `/api/projects/${project.id}`,
                response.status(),
                body,
            );
        } finally {
            await deleteProject(request, owner.accessToken, project.id);
        }
    });

    test("ATC17 - Hoàn thành Sprint khi còn Task chưa hoàn thành", async ({
        request,
        page,
    }, testInfo) => {
        const owner = await login(
            request,
            process.env.TEST_EMAIL,
            process.env.TEST_PASSWORD,
        );
        const project = await createProject(
            request,
            owner.accessToken,
            `Incomplete sprint ${Date.now()}`,
        );

        try {
            const sprintResponse = await request.post(
                `${API}/projects/${project.id}/sprints`,
                {
                    headers: { Authorization: `Bearer ${owner.accessToken}` },
                    data: { name: "Sprint has unfinished task" },
                },
            );
            expect(sprintResponse.status()).toBe(201);
            const sprint = await sprintResponse.json();

            const storyResponse = await request.post(
                `${API}/projects/${project.id}/backlog`,
                {
                    headers: { Authorization: `Bearer ${owner.accessToken}` },
                    data: { title: "Unfinished sprint task" },
                },
            );
            expect(storyResponse.status()).toBe(201);
            const story = await storyResponse.json();

            const assignResponse = await request.patch(
                `${API}/backlog/${story.id}/add-to-sprint`,
                {
                    headers: { Authorization: `Bearer ${owner.accessToken}` },
                    data: { sprintId: sprint.id },
                },
            );
            expect(assignResponse.status()).toBe(200);

            const startResponse = await request.patch(
                `${API}/sprints/${sprint.id}/start`,
                { headers: { Authorization: `Bearer ${owner.accessToken}` } },
            );
            expect(startResponse.status()).toBe(200);

            const completeResponse = await request.patch(
                `${API}/sprints/${sprint.id}/complete`,
                { headers: { Authorization: `Bearer ${owner.accessToken}` } },
            );
            expect(completeResponse.status()).toBe(200);
            const body = await completeResponse.json();
            expect(body.status).toBe("Completed");

            const backlogResponse = await request.get(
                `${API}/projects/${project.id}/backlog`,
                { headers: { Authorization: `Bearer ${owner.accessToken}` } },
            );
            expect(backlogResponse.status()).toBe(200);
            const backlog = await backlogResponse.json();
            const returnedTask = backlog.find(
                (task) => task.id === story.id,
            );
            expect(returnedTask).toBeDefined();
            expect(returnedTask.sprintId).toBeNull();
            await attachApiEvidence(
                page,
                testInfo,
                "tc13",
                "ATC17: Hoàn thành Sprint khi còn Task chưa hoàn thành",
                "PATCH",
                `/api/sprints/${sprint.id}/complete`,
                completeResponse.status(),
                body,
            );
        } finally {
            await deleteProject(request, owner.accessToken, project.id);
        }
    });

    test("ATC18 - Cập nhật Task đồng thời với cùng phiên bản dữ liệu", async ({
        request,
        page,
    }, testInfo) => {
        const owner = await login(
            request,
            process.env.TEST_EMAIL,
            process.env.TEST_PASSWORD,
        );
        const project = await createProject(
            request,
            owner.accessToken,
            `Task conflict ${Date.now()}`,
        );

        try {
            const task = await createTask(
                request,
                owner.accessToken,
                project.id,
                "Concurrent task",
            );
            const firstUpdate = await request.put(`${API}/tasks/${task.id}`, {
                headers: { Authorization: `Bearer ${owner.accessToken}` },
                data: { title: "First update", version: task.version },
            });
            expect(firstUpdate.status()).toBe(200);

            const secondUpdate = await request.put(`${API}/tasks/${task.id}`, {
                headers: { Authorization: `Bearer ${owner.accessToken}` },
                data: { title: "Second update", version: task.version },
            });
            expect(secondUpdate.status()).toBe(409);
            const body = await secondUpdate.json();
            expect(body).toEqual({
                message: "Task đã được cập nhật bởi người khác. Vui lòng tải lại trang để xem thông tin mới nhất.",
                code: "TASK_VERSION_CONFLICT",
            });
            await attachApiEvidence(
                page,
                testInfo,
                "tc14",
                "ATC18: Cập nhật Task đồng thời cùng phiên bản",
                "PUT",
                `/api/tasks/${task.id}`,
                secondUpdate.status(),
                body,
            );
        } finally {
            await deleteProject(request, owner.accessToken, project.id);
        }
    });

    test("ATC19 - Thêm User Story vào Sprint thuộc Project khác", async ({
        request,
        page,
    }, testInfo) => {
        const owner = await login(
            request,
            process.env.TEST_EMAIL,
            process.env.TEST_PASSWORD,
        );
        const projectA = await createProject(
            request,
            owner.accessToken,
            `Story project A ${Date.now()}`,
        );
        const projectB = await createProject(
            request,
            owner.accessToken,
            `Story project B ${Date.now()}`,
        );

        try {
            const storyResponse = await request.post(
                `${API}/projects/${projectA.id}/backlog`,
                {
                    headers: { Authorization: `Bearer ${owner.accessToken}` },
                    data: { title: "Cross-project story", priority: "Medium" },
                },
            );
            expect(storyResponse.status()).toBe(201);
            const story = await storyResponse.json();

            const sprintResponse = await request.post(
                `${API}/projects/${projectB.id}/sprints`,
                {
                    headers: { Authorization: `Bearer ${owner.accessToken}` },
                    data: { name: "Sprint in project B" },
                },
            );
            expect(sprintResponse.status()).toBe(201);
            const sprint = await sprintResponse.json();

            const response = await request.patch(
                `${API}/backlog/${story.id}/add-to-sprint`,
                {
                    headers: { Authorization: `Bearer ${owner.accessToken}` },
                    data: { sprintId: sprint.id },
                },
            );
            expect(response.status()).toBe(400);
            const body = await response.json();
            expect(body).toEqual({
                message: "Sprint does not belong to this project.",
            });
            await attachApiEvidence(
                page,
                testInfo,
                "tc15",
                "ATC19: Thêm User Story vào Sprint thuộc Project khác",
                "PATCH",
                `/api/backlog/${story.id}/add-to-sprint`,
                response.status(),
                body,
            );
        } finally {
            await deleteProject(request, owner.accessToken, projectA.id);
            await deleteProject(request, owner.accessToken, projectB.id);
        }
    });

    test("ATC20 - Truy cập API khi mất quyền thành viên của Project", async ({
        request,
        page,
    }, testInfo) => {
        const owner = await login(
            request,
            process.env.TEST_EMAIL,
            process.env.TEST_PASSWORD,
        );
        const member = await register(request, "removed-member");
        const memberLogin = await login(
            request,
            member.email,
            member.password,
        );
        const project = await createProject(
            request,
            owner.accessToken,
            `Removed member ${Date.now()}`,
        );

        try {
            const addResponse = await addMember(
                request,
                owner.accessToken,
                project.id,
                member.email,
                "MEMBER",
            );
            const boardBefore = await request.get(
                `${API}/projects/${project.id}/board`,
                {
                    headers: {
                        Authorization: `Bearer ${memberLogin.accessToken}`,
                    },
                },
            );
            expect(boardBefore.status()).toBe(200);

            const removeResponse = await request.delete(
                `${API}/projects/${project.id}/members/${addResponse.member.userId}`,
                {
                    headers: { Authorization: `Bearer ${owner.accessToken}` },
                },
            );
            expect(removeResponse.status()).toBe(200);

            const boardAfter = await request.get(
                `${API}/projects/${project.id}/board`,
                {
                    headers: {
                        Authorization: `Bearer ${memberLogin.accessToken}`,
                    },
                },
            );
            expect(boardAfter.status()).toBe(403);
            const body = await boardAfter.json();
            expect(body).toEqual({
                error: "You are not a member of this project.",
            });
            await attachApiEvidence(
                page,
                testInfo,
                "tc16",
                "ATC20: Truy cập API khi mất quyền thành viên Project",
                "GET",
                `/api/projects/${project.id}/board`,
                boardAfter.status(),
                body,
            );
        } finally {
            await deleteProject(request, owner.accessToken, project.id);
        }
    });

    test("ATC21 - Tạo Task với Column thuộc Project khác", async ({
        request,
        page,
    }, testInfo) => {
        const owner = await login(
            request,
            process.env.TEST_EMAIL,
            process.env.TEST_PASSWORD,
        );
        const projectA = await createProject(
            request,
            owner.accessToken,
            `Task cross project A ${Date.now()}`,
        );
        const projectB = await createProject(
            request,
            owner.accessToken,
            `Task cross project B ${Date.now()}`,
        );

        try {
            const columnB = await getTodoColumn(
                request,
                owner.accessToken,
                projectB.id,
            );
            const response = await request.post(`${API}/tasks`, {
                headers: {
                    Authorization: `Bearer ${owner.accessToken}`,
                },
                data: {
                    projectId: projectA.id,
                    columnId: columnB.id,
                    title: "Task với Column thuộc Project khác",
                    description: "Phải bị từ chối",
                },
            });
            const body = await response.json();

            expect(response.status()).toBe(400);
            expect(body.message).toBe(
                "Cột không tồn tại trong dự án này.",
            );
            await attachApiEvidence(
                page,
                testInfo,
                "tc21",
                "Tạo Task với Column thuộc Project khác",
                "POST",
                "/api/tasks",
                response.status(),
                body,
            );
        } finally {
            await deleteProject(request, owner.accessToken, projectA.id);
            await deleteProject(request, owner.accessToken, projectB.id);
        }
    });
});
