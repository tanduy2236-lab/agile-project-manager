import * as commentRepository from "../repositories/comment.repository.js";
import { createUserNotification } from "./notification.service.js";
import * as projectMemberService from "./projectMember.service.js";

const PROJECT_ROLES = ["OWNER", "ADMIN", "MEMBER"];

export const getTaskComments = async (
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

    return await commentRepository.getCommentsByTaskId(
        taskId,
        page,
        limit
    );
};

export const createTaskComment = async (taskId, userId, content) => {
    if (!content?.trim()) {
        throw new Error("Comment content is required.");
    }
    const taskIdNumber = Number(taskId);
    const userIdNumber = Number(userId);

    const { task } = await projectMemberService.requireTaskEditableRole(
        taskIdNumber,
        userIdNumber,
        PROJECT_ROLES
    );

    const comment = await commentRepository.createComment({
        taskId: taskIdNumber,
        userId: userIdNumber,
        content: content.trim(),
    });

    if (
        task.assigneeId &&
        Number(task.assigneeId) !== userIdNumber
    ) {
        await createUserNotification(
            Number(task.assigneeId),
            {
                vi: `${comment.user.name} đã bình luận trong task "${task.title}"`,
                en: `${comment.user.name} commented on the task "${task.title}"`,
            }
        );
    }

    return comment;
};
export const updateTaskComment = async (commentId,userId,content) => {
    const comment = await commentRepository.findCommentById(commentId);

    if (!comment) {
        throw new Error("Comment not found.");
    }

    await projectMemberService.requireTaskEditableRole(
        comment.taskId,
        userId,
        PROJECT_ROLES
    );

    if (comment.userId !== Number(userId)) {
        const error = new Error("You can only edit your own comment.");
        error.status = 403;
        throw error;
    }

    if (!content?.trim()) {
        throw new Error("Comment content is required.");
    }

    return await commentRepository.updateComment(
        commentId,
        content.trim()
    );
};
export const deleteTaskComment = async (commentId, userId) => {
    const comment = await commentRepository.findCommentById(commentId);

    if (!comment) {
        throw new Error("Comment not found.");
    }

    await projectMemberService.requireTaskEditableRole(
        comment.taskId,
        userId,
        PROJECT_ROLES
    );

    if (comment.userId !== Number(userId)) {
        const error = new Error("You can only delete your own comment.");
        error.status = 403;
        throw error;
    }

    await commentRepository.deleteComment(commentId);

    return {
        message: "Comment deleted successfully.",
    };
};