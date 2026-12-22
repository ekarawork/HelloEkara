
"use strict";

const express = require("express");

const router = express.Router();

const {
    adminEmployeeTaskController,
} = require("../../../../controllers/index");

const authenticate = require("../../../../middleware/authenticate");
const authorize = require("../../../../middleware/authorize");

/* ========================= Get Employee Tasks ========================= */

router.get(
    "/list",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminEmployeeTaskController.getEmployeeTasks
);

/* ========================= Get Employee Task Details ========================= */

router.get(
    "/list/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminEmployeeTaskController.getEmployeeTask
);

/* =========================================================
   OVERDUE REASON REVIEW
========================================================= */

/*
   GET /admin/employee-tasks/overdue-reasons
   Get overdue reason review list
*/

router.get(
    "/overdue-reasons",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminEmployeeTaskController.getOverdueReasonTasks
);

/*
   GET /admin/employee-tasks/overdue-reasons/:uuid
   Get overdue reason details
*/

router.get(
    "/overdue-reasons/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminEmployeeTaskController.getOverdueReasonTask
);

/*
   PATCH /admin/employee-tasks/overdue-reasons/:uuid/review
   Approve or reject overdue reason
*/

router.patch(
    "/overdue-reasons/:uuid/review",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminEmployeeTaskController.reviewOverdueReason
);
/* ========================= Exports ========================= */

module.exports = router;
