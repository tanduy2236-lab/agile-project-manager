import * as taskRepository from "../repositories/task.repository.js";
import prisma from "../config/prisma.js";
import { createUserNotification } from "./notification.service.js";
import * as taskHistoryService from "./taskHistory.service.js";
import * as projectMemberService from "./projectMember.service.js";
import {
    createColumnStatusKey,
    getTaskStatusForColumn,
    normalizeColumnName,
} from "../utils/column.utils.js";
import { isTaskCompleted } from "../utils/task.utils.js";
import { pickTaskUpdate } from "../utils/taskUpdate.utils.js";
import * as taskDependencyRepository from "../repositories/taskDependency.repository.js";
import { recordActivity } from "./activity.service.js";
import { runAutomation } from "./automationEngine.service.js";
const safeRecordActivity = async (data) => {
    try {
        await recordActivity(data);
    } catch (error) {
        console.error("Record Activity Error:", error);
    }
};
const createConflictError = () => {
    const error = new Error(
        "Task đã được cập nhật bởi người khác. Vui lòng tải lại trang để xem thông tin mới nhất."
    )
    error.status = 409;
    error.code = "TASK_VERSION_CONFLICT";

    return error;
}
export const getBoardByProjectId = async (projectId, userId) => {
    await projectMemberService.requireRole(
        projectId,
        userId,
        ["OWNER", "ADMIN", "MEMBER"]
    );

    return await taskRepository.getBoardByProjectId(projectId);
};
export const createTaskColumn = async (projectId, columnData, userId) => {
    const projectIdNumber = Number(projectId);

    await projectMemberService.requireProjectEditableRole(
        projectIdNumber,
        userId,
        ["OWNER", "ADMIN", "MEMBER"]
    );

    const name = normalizeColumnName(columnData?.name);

    if (!name || name === "CUSTOM") {
        const error = new Error("Tên cột không hợp lệ.");
        error.status = 400;
        throw error;
    }

    const existingColumns = await prisma.taskColumn.findMany({
        where: { projectId: projectIdNumber },
        select: { statusKey: true },
    });

    const duplicateName = await prisma.taskColumn.findFirst({
        where: {
            projectId: projectIdNumber,
            name: {
                equals: name,
                mode: "insensitive",
            },
        },
    });

    if (duplicateName) {
        const error = new Error("Tên cột đã tồn tại trong dự án.");
        error.status = 409;
        throw error;
    }

    const statusKey = createColumnStatusKey(
        name,
        new Set(existingColumns.map((column) => column.statusKey))
    );

    const lastColumn = await prisma.taskColumn.findFirst({
        where: { projectId: projectIdNumber },
        orderBy: { position: "desc" },
    });

    const column = await prisma.taskColumn.create({
        data: {
            projectId: projectIdNumber,
            name,
            statusKey,
            position: (lastColumn?.position ?? 0) + 1,
        },
    });

    if (lastColumn) {
        const transitionExists = await prisma.taskColumnTransition.findFirst({
            where: {
                projectId: projectIdNumber,
                fromColumnId: lastColumn.id,
                toColumnId: column.id,
            },
        });

        if (!transitionExists) {
            await prisma.taskColumnTransition.create({
                data: {
                    projectId: projectIdNumber,
                    fromColumnId: lastColumn.id,
                    toColumnId: column.id,
                },
            });
        }
    }
    return column;
};

export const updateTaskColumn = async (projectId, columnId, columnData, userId) => {
    const projectIdNumber = Number(projectId);
    const columnIdNumber = Number(columnId);

    await projectMemberService.requireProjectEditableRole(
        projectIdNumber,
        userId,
        ["OWNER", "ADMIN", "MEMBER"]
    );

    const column = await prisma.taskColumn.findFirst({
        where: {
            id: columnIdNumber,
            projectId: projectIdNumber,
        },
    });

    if (!column) {
        const error = new Error("Cột không tồn tại trong dự án này.");
        error.status = 400;
        throw error;
    }

    const name = normalizeColumnName(columnData?.name);

    if (!name || name === "CUSTOM") {
        const error = new Error("Tên cột không hợp lệ.");
        error.status = 400;
        throw error;
    }

    const duplicateName = await prisma.taskColumn.findFirst({
        where: {
            projectId: projectIdNumber,
            name: {
                equals: name,
                mode: "insensitive",
            },
            id: {
                not: columnIdNumber,
            },
        },
    });

    if (duplicateName) {
        const error = new Error("Tên cột đã tồn tại trong dự án.");
        error.status = 409;
        throw error;
    }

    return await prisma.taskColumn.update({
        where: {
            id: columnIdNumber,
        },
        data: {
            name,
            statusKey: column.statusKey,
        },
    });
};

export const deleteTaskColumn = async (projectId, columnId, userId) => {
    const projectIdNumber = Number(projectId);
    const columnIdNumber = Number(columnId);

    await projectMemberService.requireProjectEditableRole(
        projectIdNumber,
        userId,
        ["OWNER", "ADMIN", "MEMBER"]
    );

    const column = await prisma.taskColumn.findFirst({
        where: {
            id: columnIdNumber,
            projectId: projectIdNumber,
        },
        include: {
            tasks: {
                select: {
                    id: true,
                },
            },
        },
    });

    if (!column) {
        const error = new Error("Cột không tồn tại trong dự án này.");
        error.status = 400;
        throw error;
    }

    if (column.tasks.length > 0) {
        const error = new Error(
            "Không thể xóa cột đang có task. Hãy di chuyển hoặc xóa các task trước."
        );
        error.status = 400;
        throw error;
    }

    await prisma.taskColumn.delete({
        where: {
            id: columnIdNumber,
        },
    });

    return {
        message: "Task column deleted successfully.",
    };
};

export const createTask = async (taskData, userId) => {
    const {projectId,columnId,title,description,priority,assigneeId,dueDate,position} = taskData;
    await projectMemberService.requireProjectEditableRole(
        projectId,
        userId,
        ["OWNER", "ADMIN", "MEMBER"]
    );

    if (!projectId) {
        throw new Error("Project is required.");
    }

    if (!columnId) {
        throw new Error("Column is required.");
    }

    if (!title?.trim()) {
        throw new Error("Task title is required.");
    }
        const column = await prisma.taskColumn.findFirst({
        where: {
            id: Number(columnId),
            projectId: Number(projectId),
        },
    });

    if (!column) {
        const error = new Error("Cột không tồn tại trong dự án này.");
        error.status = 400;
        throw error;
    }

    const activeSprint = await prisma.sprint.findFirst({
        where: {
            projectId: Number(projectId),
            status: "Active"
        },
        orderBy: {
            id: "desc"
        }
    });

    console.log("========== CREATE TASK ==========");
    console.log("Project ID:", projectId);
    console.log("Active Sprint:", activeSprint);

    if (assigneeId) {
        const member = await prisma.projectMember.findUnique({
            where: {
                projectId_userId: {
                    projectId: Number(projectId),
                    userId: Number(assigneeId),
                },
            },
        });

        if (!member) {
            const error = new Error("Người được giao không thuộc dự án này.");
            error.status = 400;
            throw error;
        }
    }

    const newTask = await taskRepository.createTask({
        projectId: Number(projectId),
        columnId: Number(columnId),
        sprintId: activeSprint ? activeSprint.id : null,
        title: title.trim(),
        description: description?.trim() || null,
        priority: priority || "MEDIUM",
        assigneeId: assigneeId ? Number(assigneeId) : null,
        dueDate: dueDate
            ? new Date(dueDate)
            : null,
        position: position ?? 0,
        status: column.statusKey,
    });
    await safeRecordActivity({
        projectId: newTask.projectId,
        userId,
        taskId: newTask.id,
        action: "TASK_CREATED",
        description: `đã tạo công việc "${newTask.title}"`,
        metadata: {
            taskTitle: newTask.title,
            priority: newTask.priority,
            assigneeId: newTask.assigneeId,
        },
    });
    if (assigneeId) {
        await createUserNotification(
            Number(assigneeId),
            {
                vi: `Bạn được giao task "${newTask.title}"`,
                en: `You were assigned the task "${newTask.title}"`,
            }
        );
        try {
            await runAutomation({
                projectId: newTask.projectId,
                trigger: "TASK_ASSIGNED",
                task: newTask,
                actorId: userId,
            });
        } catch (error) {
            console.error("Workflow Automation Error:", error);
        }
    }
    return newTask;
};
export const updateTask = async (taskId, data, changedById) => {
    const { version } = data;
    if (!Number.isInteger(version) || version < 0) {
        const error = new Error("Invalid version number.");
        error.status = 400;
        throw error;
    }
    const task = await taskRepository.findTaskById(taskId);

    if (!task) {
        throw new Error("Task not found.");
    }

    await projectMemberService.requireProjectEditableRole(
        task.projectId,
        changedById,
        ["OWNER", "ADMIN", "MEMBER"]
    );

    const updateData = pickTaskUpdate(data);

    // Người được giao mới phải là thành viên của dự án
    if (updateData.assigneeId && updateData.assigneeId !== task.assigneeId) {
        const member = await prisma.projectMember.findUnique({
            where: {
                projectId_userId: {
                    projectId: task.projectId,
                    userId: updateData.assigneeId,
                },
            },
        });

        if (!member) {
            const error = new Error("Người được giao không thuộc dự án này.");
            error.status = 400;
            throw error;
        }
    }

    const updatedTask = await taskRepository.updateTaskIfVersion(
        taskId,
        version,
        updateData
    );

    if (!updatedTask) {
        throw createConflictError();
    }

    const historyEntries = [
        ["title", task.title, updateData.title],
        ["description", task.description, updateData.description],
        ["priority", task.priority, updateData.priority],
        ["assigneeId", task.assigneeId, updateData.assigneeId],
        ["dueDate", task.dueDate, updateData.dueDate],
    ];
    const changedFields = [];
    let assigneeChanged = false;
    for (const [field, oldValue, newValue] of historyEntries) {
        if (newValue === undefined) continue;

        let changed = false;

        if (field === "dueDate") {
            const oldDate = oldValue
                ? new Date(oldValue).getTime()
                : null;
            const newDate = newValue
                ? new Date(newValue).getTime()
                : null;

            changed = oldDate !== newDate;
        } else if (field === "assigneeId") {
            changed =
                (oldValue ?? null) !==
                (newValue ? Number(newValue) : null);
        } else {
            changed = oldValue !== newValue;
        }

        if (changed) {
            await taskHistoryService.createTaskHistory({
                taskId: Number(taskId),
                changedById: Number(changedById),
                field:
                    field === "assigneeId"
                        ? "assignee"
                        : field,
                oldValue:
                    oldValue === null || oldValue === undefined
                        ? null
                        : String(oldValue),
                newValue:
                    newValue === null || newValue === undefined
                        ? null
                        : String(newValue),
            });
        }
        if (changed) {
            changedFields.push(field);

            if (field === "assigneeId") {
                assigneeChanged = true;
            }
        }
    }
    // Ghi nhận hoạt động cập nhật Task
    const updatedFields = changedFields.filter(
        (field) => field !== "assigneeId"
    );

    if (updatedFields.length > 0) {
        await safeRecordActivity({
            projectId: updatedTask.projectId,
            userId: changedById,
            taskId: updatedTask.id,
            action: "TASK_UPDATED",
            description: `đã cập nhật công việc "${updatedTask.title}"`,
            metadata: {
                changedFields: updatedFields,
            },
        });
    }

    // Ghi nhận hoạt động giao người thực hiện
    if (assigneeChanged) {
        const assigneeName = updatedTask.assignee?.name;

        await safeRecordActivity({
            projectId: updatedTask.projectId,
            userId: changedById,
            taskId: updatedTask.id,
            action: "TASK_ASSIGNED",
            description: updatedTask.assigneeId
                ? `đã giao công việc "${updatedTask.title}" cho ${assigneeName}`
                : `đã bỏ phân công công việc "${updatedTask.title}"`,
            metadata: {
                oldAssigneeId: task.assigneeId,
                newAssigneeId: updatedTask.assigneeId,
            },
        });
    }
    if (
        updateData.assigneeId &&
        Number(updateData.assigneeId) !== task.assigneeId
    ) {
        await createUserNotification(
        Number(updateData.assigneeId),
        {
            vi: `Bạn được giao task "${updatedTask.title}"`,
            en: `You were assigned the task "${updatedTask.title}"`,
        }
        );
        try {
            await runAutomation({
                projectId: updatedTask.projectId,
                trigger: "TASK_ASSIGNED",
                task: updatedTask,
                actorId: changedById,
            });
        } catch (error) {
            console.error("Workflow Automation Error:", error);
        }
    }

        return updatedTask;
};


export const moveTask = async (
    taskId,
    columnId,
    position,
    changedById,
    version
) => {
    if (!Number.isInteger(Number(version)) || Number(version) < 0) {
        const error = new Error("Phiên bản Task không hợp lệ.");
        error.status = 400;
        throw error;
    }

    const task = await taskRepository.findTaskById(taskId);

    if (!task) {
        const error = new Error("Không tìm thấy Task.");
        error.status = 404;
        throw error;
    }

    await projectMemberService.requireProjectEditableRole(
        task.projectId,
        changedById,
        ["OWNER", "ADMIN", "MEMBER"]
    );

    const newColumn = await prisma.taskColumn.findFirst({
        where: {
            id: Number(columnId),
            projectId: task.projectId,
        },
    });

    if (!newColumn) {
        const error = new Error(
            "Cột đích không tồn tại trong dự án này."
        );
        error.status = 400;
        throw error;
    }

    const oldColumnId = task.columnId;

    if (
        Number(oldColumnId) !== Number(columnId) &&
        isTaskCompleted({ column: newColumn })
    ) {
        const blockedByRecords =
            await taskDependencyRepository.findBlockedBy(
                Number(taskId)
            );
        const incompleteDependencies = blockedByRecords.filter(
            (dependency) =>
                !isTaskCompleted(dependency.dependsOnTask)
        );

        if (incompleteDependencies.length > 0) {
            const error = new Error(
                `Không thể hoàn thành Task này vì còn ${incompleteDependencies.length} công việc phụ thuộc chưa hoàn thành.`
            );
            error.status = 400;
            throw error;
        }
    }

    // Lấy thông tin cột cũ
    const oldColumn = oldColumnId !== null
        ? await prisma.taskColumn.findUnique({
            where: {
                id: Number(oldColumnId),
            },
        })
        : null;

    // Kiểm tra workflow transition
    if (
        oldColumnId !== null &&
        Number(oldColumnId) !== Number(columnId)
    ) {
        const transition = await prisma.taskColumnTransition.findFirst({
            where: {
                projectId: task.projectId,
                fromColumnId: Number(oldColumnId),
                toColumnId: Number(columnId),
            },
        });

        if (!transition) {
            console.warn(
                `No workflow transition found from column ${oldColumnId} to ${columnId}. Allowing task move for custom column flow.`
            );
        }
    }

    // Cập nhật vị trí Task
    const updatedTask =
        await taskRepository.moveTaskIfVersion(
            taskId,
            Number(version),
            Number(columnId),
            Number(position),
            getTaskStatusForColumn(newColumn)
        );

    if (!updatedTask) {
        const error = new Error(
            "Task đã được cập nhật bởi người khác. Vui lòng tải lại trang."
        );
        error.status = 409;
        error.code = "TASK_VERSION_CONFLICT";
        throw error;
    }

    // Ghi Task History khi chuyển sang cột khác
    if (
        oldColumnId !== null &&
        Number(oldColumnId) !== Number(columnId)
    ) {
        await taskHistoryService.createTaskHistory({
            taskId: Number(taskId),
            changedById: Number(changedById),
            field: "column",
            oldValue: oldColumn?.name || null,
            newValue: newColumn.name,
        });

        // Ghi Activity Timeline
        await safeRecordActivity({
            projectId: updatedTask.projectId,
            userId: changedById,
            taskId: updatedTask.id,
            action: "TASK_MOVED",
            description: `đã chuyển công việc "${updatedTask.title}" từ "${oldColumn?.name || "Không xác định"}" sang "${newColumn.name}"`,
            metadata: {
                oldColumnId,
                oldColumnName: oldColumn?.name || null,
                newColumnId: newColumn.id,
                newColumnName: newColumn.name,
            },
        });
         // Chạy Workflow Automation
        try {
            await runAutomation({
                projectId: updatedTask.projectId,
                trigger: "TASK_STATUS_CHANGED",
                task: updatedTask,
                actorId: changedById,
                fromStatus: oldColumn.name,
                toStatus: newColumn.name,
            });
        } catch (error) {
            console.error(
                "Workflow Automation Error:",
                error
            );
        }
    }

    return updatedTask;
};


export const deleteTask = async (taskId, userId) => {
    const task = await taskRepository.findTaskById(taskId);

    if (!task) {
        throw new Error("Task not found.");
    }

    await projectMemberService.requireProjectEditableRole(
        task.projectId,
        userId,
        ["OWNER", "ADMIN"]
    );

    // Xóa Task trước
    await taskRepository.deleteTask(taskId);

    // Ghi nhận hoạt động sau khi xóa thành công
    await safeRecordActivity({
        projectId: task.projectId,
        userId,
        taskId: null,
        action: "TASK_DELETED",
        description: `đã xóa công việc "${task.title}"`,
        metadata: {
            deletedTaskId: task.id,
            taskTitle: task.title,
        },
    });

    return {
        message: "Task deleted successfully."
    };
};
export const notifyTaskMoved = async (taskId, columnId) => {
    const task = await taskRepository.findTaskById(taskId);

    if (!task) {
        throw new Error("Task not found.");
    }

    if (!task.assigneeId) {
        return;
    }

    const column = await prisma.taskColumn.findUnique({
        where: {
            id: Number(columnId)
        }
    });

    if (!column) {
        return;
    }

    await createUserNotification(
        task.assigneeId,
        {
            vi: `Task "${task.title}" đã được chuyển sang ${column.name}`,
            en: `Task "${task.title}" was moved to ${column.name}`,
        }
    );
};
export const getTaskById = async (taskId) => {
    return await taskRepository.findTaskById(taskId);
};