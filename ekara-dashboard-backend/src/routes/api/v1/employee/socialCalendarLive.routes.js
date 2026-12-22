
"use strict";

const express = require("express");

const router = express.Router();

const {
    employeeSocialCalendarLiveController,
} = require("../../../../controllers/index");

const authenticate =
    require("../../../../middleware/authenticate");

const authorize =
    require("../../../../middleware/authorize");

/* =========================================================
   CREATE EMPLOYEE SOCIAL CALENDAR LIVE
========================================================= */

/*
   POST /employee/social-calendar-lives
*/

router.post(
    "/",
    authenticate,
    authorize("EMPLOYEE"),
    employeeSocialCalendarLiveController.createSocialCalendarLive
);

/* =========================================================
   EMPLOYEE SOCIAL CALENDAR LIVE DASHBOARD
========================================================= */

/*
   GET /employee/social-calendar-lives
*/

router.get(
    "/",
    authenticate,
    authorize("EMPLOYEE"),
    employeeSocialCalendarLiveController.getSocialCalendarLiveDashboard
);

/* =========================================================
   EMPLOYEE SOCIAL CALENDAR LIVE DETAILS
========================================================= */

/*
   GET /employee/social-calendar-lives/:uuid
*/

router.get(
    "/:uuid",
    authenticate,
    authorize("EMPLOYEE"),
    employeeSocialCalendarLiveController.getSocialCalendarLive
);

/* =========================================================
   UPDATE EMPLOYEE SOCIAL CALENDAR LIVE
========================================================= */

/*
   PATCH /employee/social-calendar-lives/:uuid
*/

router.patch(
    "/:uuid",
    authenticate,
    authorize("EMPLOYEE"),
    employeeSocialCalendarLiveController.updateSocialCalendarLive
);

/* =========================================================
   EMPLOYEE SOCIAL CALENDAR LIVE STATUS
========================================================= */

/*
   PATCH /employee/social-calendar-lives/:uuid/status
*/

router.patch(
    "/:uuid/status",
    authenticate,
    authorize("EMPLOYEE"),
    employeeSocialCalendarLiveController.updateSocialCalendarLiveStatus
);

/* =========================================================
   EXPORT
========================================================= */

module.exports = router;
