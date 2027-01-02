import { text, longText, password, email, integer, date, oneOf } from "../utils/validate.js";

const required = { required: true };

export const registerSchema = {
    name: text(100)(required),
    email: email(required),
    password: password(required),
};

export const projectSchema = {
    name: text(100)(required),
    description: longText(2000)(),
};

export const createTaskSchema = {
    projectId: integer(1)(required),
    columnId: integer(1)(required),
    title: text(200)(required),
    description: longText(10000)(),
    priority: text(20)(),
    assigneeId: integer(1)(),
    dueDate: date(),
    position: integer(0)(),
};

export const updateTaskSchema = {
    version: integer(0)(required),
    title: text(200)(),
    description: longText(10000)(),
    priority: text(20)(),
    storyPoint: integer(0)(),
    assigneeId: integer(1)(),
    dueDate: date(),
};

export const moveTaskSchema = {
    columnId: integer(1)(required),
    position: integer(0)(required),
    version: integer(0)(required),
};

export const dependencySchema = { dependsOnTaskId: integer(1)(required) };

// Khi sửa sprint đang chạy, client chỉ gửi ngày nên không trường nào bắt buộc
export const updateSprintSchema = {
    name: text(100)(),
    goal: longText(2000)(),
    startDate: date(),
    endDate: date(),
};

export const createSprintSchema = { ...updateSprintSchema, name: text(100)(required) };

export const addMemberSchema = {
    email: email(required),
    role: oneOf(["ADMIN", "MEMBER"])(),
};

export const memberRoleSchema = { role: oneOf(["ADMIN", "MEMBER"])(required) };

export const commentSchema = { content: text(5000)(required) };
