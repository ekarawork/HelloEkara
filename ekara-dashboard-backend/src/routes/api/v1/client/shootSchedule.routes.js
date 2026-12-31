"use strict";

const express = require("express");

const router = express.Router();

const {
    clientShootScheduleController,
} = require("../../../../controllers/index");

const clientPortalAuthenticate =
    require("../../../../middleware/clientPortalAuthenticate");

/* ========================= Shoot Schedule Stats ========================= */

router.get(
    "/stats",
    clientPortalAuthenticate,
    clientShootScheduleController.getShootScheduleStats
);

/* ========================= Upcoming Shoot Schedules ========================= */

router.get(
    "/upcoming",
    clientPortalAuthenticate,
    clientShootScheduleController.getUpcomingShootSchedules
);

/* ========================= Overdue Shoot Schedules ========================= */

router.get(
    "/overdue",
    clientPortalAuthenticate,
    clientShootScheduleController.getOverdueShootSchedules
);

/* ========================= Get Shoot Schedule Details ========================= */

router.get(
    "/:uuid",
    clientPortalAuthenticate,
    clientShootScheduleController.getShootSchedule
);

/* ========================= Get Shoot Schedule List ========================= */

router.get(
    "/",
    clientPortalAuthenticate,
    clientShootScheduleController.getShootSchedules
);

/* ========================= Approve Shoot Schedule ========================= */

router.patch(
    "/:uuid/approve",
    clientPortalAuthenticate,
    clientShootScheduleController.approveShootSchedule
);
/* ========================= Export ========================= */

module.exports = router;