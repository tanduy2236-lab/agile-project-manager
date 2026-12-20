import prisma from "../config/prisma.js";

export const createTaskHistory = async (data) => {
    return await prisma.taskHistory.create({
        data,
    });
};
export const getTaskHistoryByTaskId = async (
    taskId,
    page = 1,
    limit = 10
) => {
    const where = {
        taskId: Number(taskId),
    };

    const [history, total] = await Promise.all([
        prisma.taskHistory.findMany({
            where,
            orderBy: [
                { createdAt: "desc" },
                { id: "desc" },
            ],
            skip: (page - 1) * limit,
            take: limit,
            include: {
                changedBy: {
                    select: {
                        id: true,
                        name: true,
                        avatar: true,
                    },
                },
            },
        }),

        prisma.taskHistory.count({ where }),
    ]);

    return {
        history,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};