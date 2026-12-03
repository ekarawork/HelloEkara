
"use strict";

const express = require("express");

const router = express.Router();

const {
    employeeNotificationController,
} = require("../../../../controllers/index");

const authenticate =
    require("../../../../middleware/authenticate");

const authorize =
    require("../../../../middleware/authorize");

/* =========================================================
   GET MY NOTIFICATIONS
   GET /api/v1/employee/notifications
========================================================= */

router.get(
    "/",
    authenticate,
    authorize("EMPLOYEE"),
    employeeNotificationController.getMyNotifications
);

/* =========================================================
   GET UNREAD NOTIFICATIONS
   GET /api/v1/employee/notifications/unread
========================================================= */

router.get(
    "/unread",
    authenticate,
    authorize("EMPLOYEE"),
    employeeNotificationController.getUnreadNotifications
);

/* =========================================================
   GET UNREAD NOTIFICATION COUNT
   GET /api/v1/employee/notifications/unread-count
========================================================= */

router.get(
    "/unread-count",
    authenticate,
    authorize("EMPLOYEE"),
    employeeNotificationController.getUnreadNotificationCount
);

/* =========================================================
   MARK ALL NOTIFICATIONS AS READ
   PATCH /api/v1/employee/notifications/read-all
========================================================= */

router.patch(
    "/read-all",
    authenticate,
    authorize("EMPLOYEE"),
    employeeNotificationController.markAllNotificationsAsRead
);

/* =========================================================
   GET NOTIFICATION DETAILS
   GET /api/v1/employee/notifications/:uuid
========================================================= */

router.get(
    "/:uuid",
    authenticate,
    authorize("EMPLOYEE"),
    employeeNotificationController.getMyNotification
);

/* =========================================================
   MARK NOTIFICATION AS READ
   PATCH /api/v1/employee/notifications/:uuid/read
========================================================= */

router.patch(
    "/:uuid/read",
    authenticate,
    authorize("EMPLOYEE"),
    employeeNotificationController.markNotificationAsRead
);

/* =========================================================
   MARK NOTIFICATION AS UNREAD
   PATCH /api/v1/employee/notifications/:uuid/unread
========================================================= */

router.patch(
    "/:uuid/unread",
    authenticate,
    authorize("EMPLOYEE"),
    employeeNotificationController.markNotificationAsUnread
);

/* =========================================================
   DELETE NOTIFICATION
   DELETE /api/v1/employee/notifications/:uuid
========================================================= */

router.delete(
    "/:uuid",
    authenticate,
    authorize("EMPLOYEE"),
    employeeNotificationController.deleteNotification
);

/* =========================================================
   EXPORT
========================================================= */

module.exports = router;
