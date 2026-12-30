const badRequest = (message) => {
    const error = new Error(message);
    error.status = 400;
    return error;
};

// Chỉ các trường trong danh sách này được cập nhật qua PUT /tasks/:id.
// Trường khác (projectId, sprintId, columnId, status, ...) bị bỏ qua.
export const pickTaskUpdate = (input = {}) => {
    const data = {};
    const { title, description, priority, storyPoint, assigneeId, dueDate } = input;

    if (title !== undefined) {
        if (typeof title !== "string" || !title.trim()) {
            throw badRequest("Task title is required.");
        }
        data.title = title.trim();
    }

    if (description !== undefined) {
        if (description !== null && typeof description !== "string") {
            throw badRequest("Invalid description.");
        }
        data.description = description;
    }

    if (priority !== undefined) {
        if (typeof priority !== "string" || !priority.trim()) {
            throw badRequest("Invalid priority.");
        }
        data.priority = priority;
    }

    if (storyPoint !== undefined) {
        if (storyPoint !== null && (!Number.isInteger(storyPoint) || storyPoint < 0)) {
            throw badRequest("Story point must be a non-negative integer.");
        }
        data.storyPoint = storyPoint;
    }

    if (assigneeId !== undefined) {
        if (assigneeId === null || assigneeId === "") {
            data.assigneeId = null;
        } else {
            const id = Number(assigneeId);
            if (!Number.isInteger(id) || id <= 0) {
                throw badRequest("Invalid assignee.");
            }
            data.assigneeId = id;
        }
    }

    if (dueDate !== undefined) {
        if (dueDate === null || dueDate === "") {
            data.dueDate = null;
        } else {
            const date = new Date(dueDate);
            if (typeof dueDate !== "string" || Number.isNaN(date.getTime())) {
                throw badRequest("Invalid due date.");
            }
            data.dueDate = date.toISOString();
        }
    }

    return data;
};
