import prisma from "../config/prisma.js";
import { getLegacyEnglishNotificationContent } from "../utils/notificationLocalization.js";


export const getNotificationsByUserId = async (
    userId,
    page = 1,
    limit = 20
) => {
    const skip = (page - 1) * limit;

    const [settings, notifications, total] = await Promise.all([
        prisma.userSetting.findUnique({
            where: { userId: Number(userId) },
            select: { language: true },
        }),

        prisma.notification.findMany({
            where: {
                userId: Number(userId),
            },
            orderBy: {
                createdAt: "desc",
            },
            skip,
            take: limit,
        }),

        prisma.notification.count({
            where: {
                userId: Number(userId),
            },
        }),
    ]);

    const data = notifications.map(
        ({ contentVi, contentEn, ...notification }) => ({
            ...notification,
            content:
                settings?.language === "en"
                    ? contentEn ??
                      getLegacyEnglishNotificationContent(notification) ??
                      notification.content
                    : contentVi ?? notification.content,
        })
    );

    return {
        data,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const getUnreadNotificationCount = async (userId) => {
    return prisma.notification.count({
        where: {
            userId,
            isRead: false,
        },
    });
};
export const createNotification = async (data) => {
    return prisma.notification.create({
        data,
    });
};
export const markNotificationAsRead = async (id, userId) => {
    return prisma.notification.updateMany({
        where: {
            id,
            userId,
        },
        data: {
            isRead: true,
        },
    });
};
export const markAllNotificationsAsRead = async (userId) => {
     return prisma.notification.updateMany({
        where: {
            userId,
            isRead: false,
        },
        data: {
            isRead: true,
        },
    });
};
export const deleteNotification = async (id, userId) => {
    return prisma.notification.deleteMany({
        where: {
            id,
            userId,
        },
    });
};