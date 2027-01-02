import test from "node:test";
import assert from "node:assert/strict";
import { findError } from "./validate.js";
import { toHttpError } from "./errors.js";
import * as s from "../validators/schemas.js";

test("chấp nhận dữ liệu client đang gửi", () => {
    assert.equal(findError(s.createTaskSchema, {
        projectId: 1, columnId: 2, title: "A", description: "",
        priority: "MEDIUM", assigneeId: "", dueDate: null, storyPoint: 3,
    }), null);
    assert.equal(findError(s.createSprintSchema, { name: "S1", goal: "", startDate: "", endDate: "" }), null);
    assert.equal(findError(s.updateSprintSchema, { endDate: "2026-12-31" }), null);
});

test("từ chối dữ liệu sai", () => {
    assert.ok(findError(s.registerSchema, { name: "A", email: "abc", password: "123456" }));
    assert.ok(findError(s.createTaskSchema, { projectId: 1, columnId: 2, title: "   " }));
    assert.ok(findError(s.moveTaskSchema, { columnId: 1, position: -1, version: 0 }));
    assert.ok(findError(s.addMemberSchema, { email: "a@b.co", role: "OWNER" }));
    assert.ok(findError(s.commentSchema, undefined));
});

test("không lộ lỗi nội bộ và đổi mã lỗi Prisma", () => {
    const internal = toHttpError(new TypeError("secret detail"), 400);
    assert.equal(internal.status, 500);
    assert.doesNotMatch(internal.message, /secret/);
    assert.equal(toHttpError({ code: "P2002" }).status, 409);
    assert.deepEqual(toHttpError(new Error("Project not found"), 404), {
        status: 404, message: "Project not found",
    });
});
