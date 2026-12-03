
"use strict";

const express = require("express");

const router = express.Router();

const {
    employeeDashboardController,
    employeePerformanceController,
} = require("../../../../controllers/index");

const authenticate =
    require("../../../../middleware/authenticate");

const authorize =
    require("../../../../middleware/authorize");

/* =========================================================
   EMPLOYEE DASHBOARD
========================================================= */

/*
   GET /employee/dashboard

   Returns:
   - Task summary
   - Recent tasks
   - Upcoming deadlines
   - Overdue tasks
   - Task status overview
*/

router.get(
    "/",
        authenticate,
    authorize("EMPLOYEE"),
    employeeDashboardController.getDashboard
);

/* =========================================================
   EMPLOYEE MONTHLY PERFORMANCE
========================================================= */

/*
   GET /employee/performance/monthly

   Query:
   - month (optional)
   - year (optional)

   Returns:
   - Monthly assigned tasks
   - Completed tasks
   - Pending tasks
   - Overdue tasks
   - On-time completions
   - Late completions
   - Completion rate
   - On-time rate
*/

router.get(
    "/monthly",
        authenticate,
    authorize("EMPLOYEE"),
    employeePerformanceController.getMonthlyPerformance
);

/* =========================================================
   EMPLOYEE MONTHLY PERFORMANCE HISTORY
========================================================= */

/*
   GET /employee/performance/history

   Query:
   - year (optional)

   Returns:
   - 12-month performance history
*/

router.get(
    "/history",
        authenticate,
    authorize("EMPLOYEE"),
    employeePerformanceController.getMonthlyHistory
);

/* =========================================================
   EMPLOYEE PERFORMANCE COMPARISON
========================================================= */

/*
   GET /employee/performance/comparison

   Query:
   - month (optional)
   - year (optional)

   Returns:
   - Current month performance
   - Previous month performance
   - Performance changes
   - Performance trend
*/

router.get(
    "/comparison",
        authenticate,
    authorize("EMPLOYEE"),
    employeePerformanceController.getPerformanceComparison
);

/* =========================================================
   EXPORT
========================================================= */

module.exports = router;
