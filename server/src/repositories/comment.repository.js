import prisma from "../config/prisma.js";

export const getCommentsByTaskId = async (
    taskId,
    page = 1,
    limit = 10
) => {
    const where = {
        taskId: Number(taskId),
    };

    const [comments, total] = await Promise.all([
        prisma.comment.findMany({
            where,
            orderBy: [
                { createdAt: "asc" },
                { id: "asc" },
            ],
            skip: (page - 1) * limit,
            take: limit,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        avatar: true,
                    },
                },
            },
        }),
        prisma.comment.count({ where }),
    ]);

    return {
        comments,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};
export const createComment = async (data) => {
    return await prisma.comment.create({
        data,
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    avatar: true,
                },
            },
        },
    });
};
export const findCommentById = async (commentId) => {
    return await prisma.comment.findUnique({
        where: {
            id: Number(commentId),
        },
    });
};
export const updateComment = async (commentId, content) => {
    return await prisma.comment.update({
        where: {
            id: Number(commentId),
        },
        data: {
            content,
        },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    avatar: true,
                },
            },
        },
    });
};
export const deleteComment = async (commentId) => {
    return await prisma.comment.delete({
        where: {
            id: Number(commentId),
        },
    });
};