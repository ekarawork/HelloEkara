
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    employeeNotificationService,
} = require("../../services/index");

/* =========================================================
   GET MY NOTIFICATIONS
========================================================= */

const getMyNotifications =
    asyncHandler(async (req, res) => {

        const notifications =
            await employeeNotificationService.getUserNotifications(
                req.user.id,
                {
                    page: Number(req.query.page) || 1,
                    limit: Number(req.query.limit) || 10,
                }
            );

        return ResponseHelper.success(
            res,
            "Employee notifications fetched successfully.",
            notifications
        );
    });

/* =========================================================
   GET NOTIFICATION DETAILS
========================================================= */

const getMyNotification =
    asyncHandler(async (req, res) => {

        const notification =
            await employeeNotificationService.getNotification(
                req.params.uuid,
                req.user.id
            );

        return ResponseHelper.success(
            res,
            "Employee notification fetched successfully.",
            notification
        );
    });

/* =========================================================
   GET UNREAD NOTIFICATIONS
========================================================= */

const getUnreadNotifications =
    asyncHandler(async (req, res) => {

        const notifications =
            await employeeNotificationService.getUnreadNotifications(
                req.user.id,
                {
                    page: Number(req.query.page) || 1,
                    limit: Number(req.query.limit) || 10,
                }
            );

        return ResponseHelper.success(
            res,
            "Unread employee notifications fetched successfully.",
            notifications
        );
    });

/* =========================================================
   GET UNREAD COUNT
========================================================= */

const getUnreadNotificationCount =
    asyncHandler(async (req, res) => {

        const count =
            await employeeNotificationService.getUnreadNotificationCount(
                req.user.id
            );

        return ResponseHelper.success(
            res,
            "Unread employee notification count fetched successfully.",
            {
                count,
            }
        );
    });

/* =========================================================
   MARK AS READ
========================================================= */

const markNotificationAsRead =
    asyncHandler(async (req, res) => {

        const notification =
            await employeeNotificationService.markNotificationAsRead(
                req.params.uuid,
                req.user.id
            );

        return ResponseHelper.success(
            res,
            "Employee notification marked as read.",
            notification
        );
    });

/* =========================================================
   MARK AS UNREAD
========================================================= */

const markNotificationAsUnread =
    asyncHandler(async (req, res) => {

        const notification =
            await employeeNotificationService.markNotificationAsUnread(
                req.params.uuid,
                req.user.id
            );

        return ResponseHelper.success(
            res,
            "Employee notification marked as unread.",
            notification
        );
    });

/* =========================================================
   MARK ALL AS READ
========================================================= */

const markAllNotificationsAsRead =
    asyncHandler(async (req, res) => {

        const result =
            await employeeNotificationService.markAllNotificationsAsRead(
                req.user.id
            );

        return ResponseHelper.success(
            res,
            "All employee notifications marked as read.",
            result
        );
    });

/* =========================================================
   DELETE NOTIFICATION
========================================================= */

const deleteNotification =
    asyncHandler(async (req, res) => {

        await employeeNotificationService.deleteNotification(
            req.params.uuid,
            req.user.id
        );

        return ResponseHelper.success(
            res,
            "Employee notification deleted successfully."
        );
    });

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getMyNotifications,
    getMyNotification,

    getUnreadNotifications,
    getUnreadNotificationCount,

    markNotificationAsRead,
    markNotificationAsUnread,
    markAllNotificationsAsRead,

    deleteNotification,
};
