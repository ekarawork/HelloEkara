"use strict";

const express = require("express");

const router = express.Router();

const {
    employeeShootScheduleController,
} = require("../../../../controllers/index");

const authenticate =
    require("../../../../middleware/authenticate");

const authorize =
    require("../../../../middleware/authorize");

/* =========================================================
   EMPLOYEE SHOOT SCHEDULE STATS
========================================================= */

/*
   GET /employee/shoot-schedules/stats
*/

router.get(
    "/stats",
    authenticate,
    authorize("EMPLOYEE"),
    employeeShootScheduleController.getShootScheduleStats
);

/* =========================================================
   EMPLOYEE UPCOMING SHOOT SCHEDULES
========================================================= */

/*
   GET /employee/shoot-schedules/upcoming
*/

router.get(
    "/upcoming",
    authenticate,
    authorize("EMPLOYEE"),
    employeeShootScheduleController.getUpcomingShootSchedules
);

/* =========================================================
   EMPLOYEE OVERDUE SHOOT SCHEDULES
========================================================= */

/*
   GET /employee/shoot-schedules/overdue
*/

router.get(
    "/overdue",
    authenticate,
    authorize("EMPLOYEE"),
    employeeShootScheduleController.getOverdueShootSchedules
);

/* =========================================================
   EMPLOYEE SHOOT SCHEDULE DASHBOARD
========================================================= */

/*
   GET /employee/shoot-schedules
*/

router.get(
    "/",
    authenticate,
    authorize("EMPLOYEE"),
    employeeShootScheduleController.getShootScheduleDashboard
);

/* =========================================================
   EMPLOYEE SHOOT SCHEDULE DETAILS
========================================================= */

/*
   GET /employee/shoot-schedules/:uuid
*/

router.get(
    "/:uuid",
    authenticate,
    authorize("EMPLOYEE"),
    employeeShootScheduleController.getShootSchedule
);

/* =========================================================
   EXPORT
========================================================= */

module.exports = router;