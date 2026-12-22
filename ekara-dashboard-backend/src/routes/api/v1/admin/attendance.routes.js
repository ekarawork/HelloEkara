"use strict";

const express = require("express");

const router = express.Router();

const {
    adminAttendanceController,
} = require("../../../../controllers/index");

const authenticate = require("../../../../middleware/authenticate");
const authorize = require("../../../../middleware/authorize");

/* ========================= Get Attendance Statistics ========================= */

router.get(
    "/stats",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminAttendanceController.getAttendanceStats
);

/* ========================= Get Attendance Calendar ========================= */

router.get(
    "/calendar",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminAttendanceController.getAttendanceCalendar
);

/* ========================= Get Attendance Employees ========================= */

router.get(
    "/employees",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminAttendanceController.getAttendanceEmployees
);

/* ========================= Get Attendance List ========================= */

router.get(
    "/list",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminAttendanceController.getAttendances
);

/* ========================= Get Attendance Details ========================= */

router.get(
    "/list/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminAttendanceController.getAttendanceDetails
);

/* ========================= Get Employee Attendance History ========================= */

router.get(
    "/employee/:employee_uuid/history",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminAttendanceController.getEmployeeAttendanceHistory
);

/* ========================= Export Attendance ========================= */

router.get(
    "/export",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminAttendanceController.exportAttendance
);

module.exports = router;