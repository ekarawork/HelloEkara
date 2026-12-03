
"use strict";

const express = require("express");

const router = express.Router();

const {
    adminEmployeePerformanceController,
} = require("../../../../controllers/index");

const authenticate = require("../../../../middleware/authenticate");
const authorize = require("../../../../middleware/authorize");


/* =========================================================
   GET ALL EMPLOYEES MONTHLY PERFORMANCE
========================================================= */

/**
 * GET /api/v1/admin/employee-performance/overview
 *
 * Query:
 * month
 * year
 */

router.get(
    "/overview",
        authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminEmployeePerformanceController
        .getAllEmployeesMonthlyPerformance
);


/* =========================================================
   GET SINGLE EMPLOYEE MONTHLY PERFORMANCE
========================================================= */

/**
 * GET /api/v1/admin/employee-performance/employees/:employeeId
 *
 * Query:
 * month
 * year
 */

router.get(
    "/employees/:employeeId",
        authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminEmployeePerformanceController
        .getEmployeeMonthlyPerformance
);


/* =========================================================
   GET EMPLOYEE MONTHLY HISTORY
========================================================= */

/**
 * GET /api/v1/admin/employee-performance/employees/:employeeId/history
 *
 * Query:
 * year
 */

router.get(
    "/employees/:employeeId/history",
        authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminEmployeePerformanceController
        .getEmployeeMonthlyHistory
);


/* =========================================================
   GET EMPLOYEE PERFORMANCE COMPARISON
========================================================= */

/**
 * GET /api/v1/admin/employee-performance/employees/:employeeId/comparison
 *
 * Query:
 * month
 * year
 */

router.get(
    "/employees/:employeeId/comparison",
        authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminEmployeePerformanceController
        .getEmployeePerformanceComparison
);


/* =========================================================
   EXPORTS
========================================================= */

module.exports = router;
