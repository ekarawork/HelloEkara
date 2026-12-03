
"use strict";

const express = require("express");

const router = express.Router();

const {
    adminSocialCalendarLiveController,
} = require("../../../../controllers/index");

const authenticate = require("../../../../middleware/authenticate");
const authorize = require("../../../../middleware/authorize");

/* ========================= Create ========================= */

router.post(
    "/create",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminSocialCalendarLiveController.createSocialCalendarLive
);

/* ========================= List ========================= */

router.get(
    "/list",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminSocialCalendarLiveController.getSocialCalendarLives
);

/* ========================= Get By UUID ========================= */

router.get(
    "/list/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminSocialCalendarLiveController.getSocialCalendarLive
);

/* ========================= Update ========================= */

router.patch(
    "/update/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminSocialCalendarLiveController.updateSocialCalendarLive
);

/* ========================= Update Status ========================= */

router.patch(
    "/status/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminSocialCalendarLiveController.updateSocialCalendarLiveStatus
);

/* ========================= Mark Overdue ========================= */

router.patch(
    "/overdue/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminSocialCalendarLiveController.markSocialCalendarLiveAsOverdue
);

/* ========================= Delete ========================= */

router.delete(
    "/delete/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminSocialCalendarLiveController.deleteSocialCalendarLive
);

/* ========================= Export ========================= */

module.exports = router;
