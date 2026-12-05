import {getAttachmentsByTaskId,getAttachmentById,createAttachment,deleteAttachment,} from "../repositories/attachment.repository.js";
import { createUserNotification } from "./notification.service.js";
import * as projectMemberService from "./projectMember.service.js";

const PROJECT_ROLES = ["OWNER", "ADMIN", "MEMBER"];

export const getTaskAttachments = async (taskId, userId) => {
    await projectMemberService.requireTaskRole(
        taskId,
        userId,
        PROJECT_ROLES
    );

    return getAttachmentsByTaskId(taskId);
};

export const getTaskAttachmentById = async (id, userId) => {
    const attachment = await getAttachmentById(id);

    if (!attachment) {
        return null;
    }

    if (!attachment.task) {
        return null;
    }

    await projectMemberService.requireProjectEditableRole(
        attachment.task.projectId,
        userId,
        PROJECT_ROLES
    );

    return attachment;
};

export const uploadTaskAttachment = async ({taskId,userId,file,}) => {
    const { task: authorizedTask } =
        await projectMemberService.requireTaskEditableRole(
            taskId,
            userId,
            PROJECT_ROLES
        );

    const attachment = await createAttachment({
        taskId,
        userId,
        fileName: file.originalname,
        fileUrl: `/uploads/${file.filename}`,
        fileType: file.mimetype,
        fileSize: file.size,
    });

    if (
        authorizedTask.assigneeId &&
        Number(authorizedTask.assigneeId) !== Number(userId)
    ) {
        await createUserNotification(
            authorizedTask.assigneeId,
            {
                vi: `Đã có file "${file.originalname}" được thêm vào task "${authorizedTask.title}"`,
                en: `The file "${file.originalname}" was added to the task "${authorizedTask.title}"`,
            },
            "ATTACHMENT",
            authorizedTask.id
        );
    }

    return attachment;
};

export const removeTaskAttachment = async (id, userId) => {
    const attachment = await getAttachmentById(id);

    if (!attachment) {
        return { count: 0 };
    }

    if (!attachment.task) {
        return { count: 0 };
    }

    await projectMemberService.requireProjectEditableRole(
        attachment.task.projectId,
        userId,
        PROJECT_ROLES
    );

    return deleteAttachment(id, userId);
};
