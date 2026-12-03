
"use strict";

const {
    employeeNotificationRepository,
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
        await employeeNotificationRepository.findByUuid(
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

        return await employeeNotificationRepository.getNotifications(
            userId,
            {
                limit,
                offset,
            }
        );

    } catch (error) {
        logger.error(
            "Failed to get employee notifications.",
            error
        );

        throw error;
    }
};

/* =========================================================
   GET UNREAD NOTIFICATIONS
========================================================= */

const getUnreadNotifications = async (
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

        return await employeeNotificationRepository.getUnreadNotifications(
            userId,
            {
                limit,
                offset,
            }
        );

    } catch (error) {
        logger.error(
            "Failed to get unread employee notifications.",
            error
        );

        throw error;
    }
};

/* =========================================================
   GET UNREAD NOTIFICATION COUNT
========================================================= */

const getUnreadNotificationCount = async (
    userId
) => {
    return await employeeNotificationRepository.getUnreadCount(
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
            await employeeNotificationRepository.findByUuid(
                uuid,
                userId
            );

        if (!notification) {
            throw new ApiError(
                404,
                "Notification not found."
            );
        }

        await employeeNotificationRepository.markAsRead(
            uuid,
            userId
        );

        return await employeeNotificationRepository.findByUuid(
            uuid,
            userId
        );

    } catch (error) {
        logger.error(
            "Failed to mark employee notification as read.",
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
            await employeeNotificationRepository.findByUuid(
                uuid,
                userId
            );

        if (!notification) {
            throw new ApiError(
                404,
                "Notification not found."
            );
        }

        await employeeNotificationRepository.markAsUnread(
            uuid,
            userId
        );

        return await employeeNotificationRepository.findByUuid(
            uuid,
            userId
        );

    } catch (error) {
        logger.error(
            "Failed to mark employee notification as unread.",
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
            await employeeNotificationRepository.markAllAsRead(
                userId
            );

        return {
            updatedCount: result[0] || 0,
        };

    } catch (error) {
        logger.error(
            "Failed to mark all employee notifications as read.",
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
            await employeeNotificationRepository.findByUuid(
                uuid,
                userId
            );

        if (!notification) {
            throw new ApiError(
                404,
                "Notification not found."
            );
        }

        await employeeNotificationRepository.deleteNotification(
            uuid,
            userId
        );

        return true;

    } catch (error) {
        logger.error(
            "Failed to delete employee notification.",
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
