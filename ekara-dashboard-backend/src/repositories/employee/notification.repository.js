
"use strict";

const {
    notification,
} = require("../../database/models");

/* =========================================================
   GET NOTIFICATIONS
========================================================= */

const getNotifications = async (
    userId,
    options = {}
) => {
    const limit = Math.max(
        1,
        Math.min(Number(options.limit) || 20, 100)
    );

    const offset = Math.max(
        0,
        Number(options.offset) || 0
    );

    return await notification.findAll({
        where: {
            user_id: userId,
        },
        order: [
            ["createdAt", "DESC"],
            ["id", "DESC"],
        ],
        limit,
        offset,
    });
};

/* =========================================================
   GET UNREAD NOTIFICATIONS
========================================================= */

const getUnreadNotifications = async (
    userId,
    options = {}
) => {
    const limit = Math.max(
        1,
        Math.min(Number(options.limit) || 20, 100)
    );

    const offset = Math.max(
        0,
        Number(options.offset) || 0
    );

    return await notification.findAll({
        where: {
            user_id: userId,
            is_read: false,
        },
        order: [
            ["createdAt", "DESC"],
            ["id", "DESC"],
        ],
        limit,
        offset,
    });
};

/* =========================================================
   GET UNREAD COUNT
========================================================= */

const getUnreadCount = async (
    userId
) => {
    return await notification.count({
        where: {
            user_id: userId,
            is_read: false,
        },
    });
};

/* =========================================================
   FIND NOTIFICATION BY UUID
========================================================= */

const findByUuid = async (
    uuid,
    userId,
    options = {}
) => {
    return await notification.findOne({
        where: {
            uuid,
            user_id: userId,
        },
        ...options,
    });
};

/* =========================================================
   MARK AS READ
========================================================= */

const markAsRead = async (
    uuid,
    userId
) => {
    return await notification.update(
        {
            is_read: true,
            read_at: new Date(),
        },
        {
            where: {
                uuid,
                user_id: userId,
                is_read: false,
            },
        }
    );
};

/* =========================================================
   MARK ALL AS READ
========================================================= */

const markAllAsRead = async (
    userId
) => {
    return await notification.update(
        {
            is_read: true,
            read_at: new Date(),
        },
        {
            where: {
                user_id: userId,
                is_read: false,
            },
        }
    );
};

/* =========================================================
   MARK AS UNREAD
========================================================= */

const markAsUnread = async (
    uuid,
    userId
) => {
    return await notification.update(
        {
            is_read: false,
            read_at: null,
        },
        {
            where: {
                uuid,
                user_id: userId,
                is_read: true,
            },
        }
    );
};

/* =========================================================
   DELETE NOTIFICATION
========================================================= */

const deleteNotification = async (
    uuid,
    userId
) => {
    return await notification.destroy({
        where: {
            uuid,
            user_id: userId,
        },
    });
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getNotifications,
    getUnreadNotifications,
    getUnreadCount,
    findByUuid,
    markAsRead,
    markAllAsRead,
    markAsUnread,
    deleteNotification,
};
