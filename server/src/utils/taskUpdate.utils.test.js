import test from "node:test";
import assert from "node:assert/strict";
import { pickTaskUpdate } from "./taskUpdate.utils.js";

test("bỏ qua các trường không được phép", () => {
    const result = pickTaskUpdate({
        title: " Mới ", projectId: 99, sprintId: 5, columnId: 7,
        status: "DONE", id: 1, version: 100,
    });
    assert.deepEqual(result, { title: "Mới" });
});

test("giữ đúng dữ liệu form chỉnh sửa gửi lên", () => {
    const form = {
        title: "A", description: "", priority: "HIGH", storyPoint: 3,
        assigneeId: 2, dueDate: "2026-12-30T00:00:00.000Z",
    };
    assert.deepEqual(pickTaskUpdate(form), form);
});

test("từ chối dữ liệu sai", () => {
    for (const bad of [{ title: " " }, { storyPoint: -1 }, { assigneeId: "x" }, { dueDate: "abc" }]) {
        assert.throws(() => pickTaskUpdate(bad), { status: 400 });
    }
});
