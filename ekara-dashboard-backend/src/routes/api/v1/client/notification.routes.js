
"use strict";

const express = require("express");

const router = express.Router();

const {
    clientNotificationController,
} = require("../../../../controllers/index");

const clientPortalAuthenticate =
    require("../../../../middleware/clientPortalAuthenticate");


/* =========================================================
   GET MY NOTIFICATIONS
   GET /api/v1/client/notifications
========================================================= */

router.get(
    "/",
    clientPortalAuthenticate,
    clientNotificationController.getMyNotifications
);


/* =========================================================
   GET UNREAD NOTIFICATIONS
   GET /api/v1/client/notifications/unread
========================================================= */

router.get(
    "/unread",
    clientPortalAuthenticate,
    clientNotificationController.getUnreadNotifications
);


/* =========================================================
   GET UNREAD NOTIFICATION COUNT
   GET /api/v1/client/notifications/unread-count
========================================================= */

router.get(
    "/unread-count",
    clientPortalAuthenticate,
    clientNotificationController.getUnreadNotificationCount
);


/* =========================================================
   MARK ALL NOTIFICATIONS AS READ
   PATCH /api/v1/client/notifications/read-all
========================================================= */

router.patch(
    "/read-all",
    clientPortalAuthenticate,
    clientNotificationController.markAllNotificationsAsRead
);


/* =========================================================
   GET NOTIFICATION DETAILS
   GET /api/v1/client/notifications/:uuid
========================================================= */

router.get(
    "/:uuid",
    clientPortalAuthenticate,
    clientNotificationController.getMyNotification
);


/* =========================================================
   MARK NOTIFICATION AS READ
   PATCH /api/v1/client/notifications/:uuid/read
========================================================= */

router.patch(
    "/:uuid/read",
    clientPortalAuthenticate,
    clientNotificationController.markNotificationAsRead
);


/* =========================================================
   MARK NOTIFICATION AS UNREAD
   PATCH /api/v1/client/notifications/:uuid/unread
========================================================= */

router.patch(
    "/:uuid/unread",
    clientPortalAuthenticate,
    clientNotificationController.markNotificationAsUnread
);


/* =========================================================
   DELETE NOTIFICATION
   DELETE /api/v1/client/notifications/:uuid
========================================================= */

router.delete(
    "/:uuid",
    clientPortalAuthenticate,
    clientNotificationController.deleteNotification
);


/* =========================================================
   EXPORT
========================================================= */

module.exports = router;
