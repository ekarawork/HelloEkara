
"use strict";

const express = require("express");

const router = express.Router();

const {
    employeeAttendanceController,
} = require("../../../../controllers/index");

const authenticate =
    require("../../../../middleware/authenticate");

const authorize =
    require("../../../../middleware/authorize");

/* =========================================================
   EMPLOYEE - CHECK IN
========================================================= */

router.post(
    "/check-in",
    authenticate,
    authorize("EMPLOYEE"),
    employeeAttendanceController.checkInEmployee
);

/* =========================================================
   EMPLOYEE - CHECK OUT
========================================================= */

router.patch(
    "/check-out",
    authenticate,
    authorize("EMPLOYEE"),
    employeeAttendanceController.checkOutEmployee
);

/* =========================================================
   EMPLOYEE - GET TODAY ATTENDANCE
========================================================= */

router.get(
    "/today",
    authenticate,
    authorize("EMPLOYEE"),
    employeeAttendanceController.getTodayEmployeeAttendance
);

/* =========================================================
   EMPLOYEE - GET ATTENDANCE HISTORY
========================================================= */

router.get(
    "/history",
    authenticate,
    authorize("EMPLOYEE"),
    employeeAttendanceController.getEmployeeAttendanceHistory
);

/* =========================================================
   EMPLOYEE - EXPORT ATTENDANCE
========================================================= */

router.get(
    "/export",
    authenticate,
    authorize("EMPLOYEE"),
    employeeAttendanceController.exportEmployeeAttendance
);
/* =========================================================
   EXPORT
========================================================= */

module.exports = router;
