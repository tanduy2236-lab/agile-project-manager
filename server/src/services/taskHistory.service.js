import * as taskHistoryRepository from "../repositories/taskHistory.repository.js";
import * as projectMemberService from "./projectMember.service.js";

const PROJECT_ROLES = ["OWNER", "ADMIN", "MEMBER"];

export const createTaskHistory = async ({taskId,changedById,field,oldValue,newValue,}) => {
    if (changedById) {
        await projectMemberService.requireTaskEditableRole(
            taskId,
            changedById,
            PROJECT_ROLES
        );
    }

    return await taskHistoryRepository.createTaskHistory({
        taskId: Number(taskId),
        changedById: changedById
            ? Number(changedById)
            : null,
        field,
        oldValue: oldValue ?? null,
        newValue: newValue ?? null,
    });
};
export const getTaskHistory = async (
    taskId,
    userId,
    options = {}
) => {
    await projectMemberService.requireTaskRole(
        taskId,
        userId,
        PROJECT_ROLES
    );

    const page = Math.max(
        1,
        Number.parseInt(options.page, 10) || 1
    );

    const limit = Math.min(
        50,
        Math.max(
            1,
            Number.parseInt(options.limit, 10) || 10
        )
    );

    return await taskHistoryRepository.getTaskHistoryByTaskId(
        taskId,
        page,
        limit
    );
};