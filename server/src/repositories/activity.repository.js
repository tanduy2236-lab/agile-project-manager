
import prisma from "../config/prisma.js";

export const createActivity = async (data) => {
    return await prisma.projectActivity.create({
        data,
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    avatar: true,
                },
            },
            task: {
                select: {
                    id: true,
                    title: true,
                },
            },
        },
    });
};


export const getActivitiesByProjectId = async (
    projectId,
    options = {}
) => {
    const page = Math.max(
        1,
        Number.parseInt(options.page, 10) || 1
    );

    const limit = Math.min(
        100,
        Math.max(
            1,
            Number.parseInt(options.limit, 10) || 10
        )
    );

    const { action } = options;

    const where = {
        projectId: Number(projectId),
        ...(action && { action }),
    };

    const [activities, total] = await Promise.all([
        prisma.projectActivity.findMany({
            where,
            orderBy: [
                { createdAt: "desc" },
                { id: "desc" },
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
                task: {
                    select: {
                        id: true,
                        title: true,
                    },
                },
            },
        }),

        prisma.projectActivity.count({
            where,
        }),
    ]);

    return {
        activities,
        total,
    };
};


export const findActivityById = async (activityId) => {
    return await prisma.projectActivity.findUnique({
        where: {
            id: Number(activityId),
        },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    avatar: true,
                },
            },
            task: {
                select: {
                    id: true,
                    title: true,
                },
            },
        },
    });
};
