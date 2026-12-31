"use strict";

const express = require("express");

const router = express.Router();

const {
    adminShootScheduleController,
} = require("../../../../controllers/index");

const authenticate = require("../../../../middleware/authenticate");
const authorize = require("../../../../middleware/authorize");

/* ========================= Create ========================= */

router.post(
    "/create",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminShootScheduleController.createShootSchedule
);

/* ========================= List ========================= */

router.get(
    "/list",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminShootScheduleController.getShootSchedules
);

/* ========================= Get By UUID ========================= */

router.get(
    "/list/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminShootScheduleController.getShootSchedule
);

/* ========================= Update ========================= */

router.patch(
    "/update/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminShootScheduleController.updateShootSchedule
);

/* ========================= Confirm ========================= */

router.patch(
    "/confirm/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminShootScheduleController.confirmShootSchedule
);

/* ========================= Delay ========================= */

router.patch(
    "/delay/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminShootScheduleController.delayShootSchedule
);

/* ========================= Complete ========================= */

router.patch(
    "/complete/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminShootScheduleController.completeShootSchedule
);

/* ========================= Cancel ========================= */

router.patch(
    "/cancel/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminShootScheduleController.cancelShootSchedule
);

/* ========================= Delete ========================= */

router.delete(
    "/delete/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminShootScheduleController.deleteShootSchedule
);

/* ========================= Export ========================= */

module.exports = router;