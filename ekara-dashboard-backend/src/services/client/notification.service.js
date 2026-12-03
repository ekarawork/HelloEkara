
"use strict";

const {
    clientNotificationRepository,
} = require("../../repositories/index");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

/* =========================================================
   GET NOTIFICATION BY UUID
========================================================= */

const getNotification = async (
    uuid,
    userId
) => {
    const notification =
        await clientNotificationRepository.findByUuid(
            uuid,
            userId
        );

    if (!notification) {
        throw new ApiError(
            404,
            "Notification not found."
        );
    }

    return notification;
};


/* =========================================================
   GET USER NOTIFICATIONS
========================================================= */

const getUserNotifications = async (
    userId,
    query = {}
) => {
    try {
        const limit = Math.min(
            Math.max(Number(query.limit) || 20, 1),
            100
        );

        const page = Math.max(
            Number(query.page) || 1,
            1
        );

        const offset = (page - 1) * limit;

        const notifications =
            await clientNotificationRepository.getNotifications(
                userId,
                {
                    limit,
                    offset,
                }
            );

        return notifications;

    } catch (error) {
        logger.error(
            "Failed to get client notifications.",
            error
        );

        throw error;
    }
};


/* =========================================================
   GET UNREAD NOTIFICATIONS
========================================================= */

const getUnreadNotifications = async (
    userId
) => {
    return await clientNotificationRepository.getUnreadNotifications(
        userId
    );
};


/* =========================================================
   GET UNREAD NOTIFICATION COUNT
========================================================= */

const getUnreadNotificationCount = async (
    userId
) => {
    return await clientNotificationRepository.getUnreadCount(
        userId
    );
};


/* =========================================================
   MARK NOTIFICATION AS READ
========================================================= */

const markNotificationAsRead = async (
    uuid,
    userId
) => {
    try {
        const notification =
            await clientNotificationRepository.findByUuid(
                uuid,
                userId
            );

        if (!notification) {
            throw new ApiError(
                404,
                "Notification not found."
            );
        }

        await clientNotificationRepository.markAsRead(
            uuid,
            userId
        );

        return await clientNotificationRepository.findByUuid(
            uuid,
            userId
        );

    } catch (error) {
        logger.error(
            "Failed to mark client notification as read.",
            error
        );

        throw error;
    }
};


/* =========================================================
   MARK NOTIFICATION AS UNREAD
========================================================= */

const markNotificationAsUnread = async (
    uuid,
    userId
) => {
    try {
        const notification =
            await clientNotificationRepository.findByUuid(
                uuid,
                userId
            );

        if (!notification) {
            throw new ApiError(
                404,
                "Notification not found."
            );
        }

        await clientNotificationRepository.markAsUnread(
            uuid,
            userId
        );

        return await clientNotificationRepository.findByUuid(
            uuid,
            userId
        );

    } catch (error) {
        logger.error(
            "Failed to mark client notification as unread.",
            error
        );

        throw error;
    }
};


/* =========================================================
   MARK ALL NOTIFICATIONS AS READ
========================================================= */

const markAllNotificationsAsRead = async (
    userId
) => {
    try {
        const result =
            await clientNotificationRepository.markAllAsRead(
                userId
            );

        return {
            updatedCount: result[0] || 0,
        };

    } catch (error) {
        logger.error(
            "Failed to mark all client notifications as read.",
            error
        );

        throw error;
    }
};


/* =========================================================
   DELETE NOTIFICATION
========================================================= */

const deleteNotification = async (
    uuid,
    userId
) => {
    try {
        const notification =
            await clientNotificationRepository.findByUuid(
                uuid,
                userId
            );

        if (!notification) {
            throw new ApiError(
                404,
                "Notification not found."
            );
        }

        await clientNotificationRepository.deleteNotification(
            uuid,
            userId
        );

        return true;

    } catch (error) {
        logger.error(
            "Failed to delete client notification.",
            error
        );

        throw error;
    }
};


/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getNotification,
    getUserNotifications,

    getUnreadNotifications,
    getUnreadNotificationCount,

    markNotificationAsRead,
    markNotificationAsUnread,
    markAllNotificationsAsRead,

    deleteNotification,
};
