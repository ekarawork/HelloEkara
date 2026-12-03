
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

/* ========================= Exports ========================= */

module.exports = router;
