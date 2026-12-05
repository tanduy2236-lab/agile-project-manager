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
export const getTaskHistory = async (taskId, userId) => {
    await projectMemberService.requireTaskRole(
        taskId,
        userId,
        PROJECT_ROLES
    );

    return await taskHistoryRepository.getTaskHistoryByTaskId(
        taskId
    );
};