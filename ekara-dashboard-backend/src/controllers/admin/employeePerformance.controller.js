
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    adminDashboardService,
    adminEmployeePerformanceService,
} = require("../../services/index");

const {
    getDashboardSchema,
} = require("../../validations/admin/dashboard.validation");

const {
    getEmployeeMonthlyPerformanceSchema,
    getAllEmployeesMonthlyPerformanceSchema,
    getEmployeeMonthlyHistorySchema,
    getEmployeePerformanceComparisonSchema,
} = require("../../validations/admin/employeePerformance.validation");


/* =========================================================
   GET ADMIN DASHBOARD
========================================================= */

/**
 * GET /api/v1/admin/dashboard
 *
 * Get admin dashboard data.
 */

const getDashboardData = asyncHandler(async (req, res) => {

    const { error, value } =
        getDashboardSchema.validate(
            req.query,
            {
                abortEarly: true,
                convert: true,
            }
        );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const dashboardData =
        await adminDashboardService.getDashboardData(value);

    return ResponseHelper.success(
        res,
        "Dashboard data fetched successfully.",
        dashboardData
    );
});


/* =========================================================
   GET ALL EMPLOYEES MONTHLY PERFORMANCE
========================================================= */

/**
 * GET /api/v1/admin/employee-performance/overview
 *
 * Query:
 * month
 * year
 *
 * Get monthly performance of all employees.
 */

const getAllEmployeesMonthlyPerformance =
    asyncHandler(async (req, res) => {

        /* -------------------------------------------------
           VALIDATE QUERY
        ------------------------------------------------- */

        const { error, value } =
            getAllEmployeesMonthlyPerformanceSchema.validate(
                req.query,
                {
                    abortEarly: true,
                    convert: true,
                }
            );

        if (error) {
            return ResponseHelper.error(
                res,
                error.details[0].message,
                null,
                422
            );
        }

        /* -------------------------------------------------
           GET PERFORMANCE
        ------------------------------------------------- */

        const performanceData =
            await adminEmployeePerformanceService
                .getAllEmployeesMonthlyPerformance(value);

        /* -------------------------------------------------
           RESPONSE
        ------------------------------------------------- */

        return ResponseHelper.success(
            res,
            "Employees monthly performance fetched successfully.",
            performanceData
        );
    });


/* =========================================================
   GET SINGLE EMPLOYEE MONTHLY PERFORMANCE
========================================================= */

/**
 * GET /api/v1/admin/employee-performance/employees/:employeeId
 *
 * Params:
 * employeeId
 *
 * Query:
 * month
 * year
 */

const getEmployeeMonthlyPerformance =
    asyncHandler(async (req, res) => {

        /* -------------------------------------------------
           VALIDATE PARAMS + QUERY
        ------------------------------------------------- */

        const { error, value } =
            getEmployeeMonthlyPerformanceSchema.validate(
                {
                    ...req.params,
                    ...req.query,
                },
                {
                    abortEarly: true,
                    convert: true,
                }
            );

        if (error) {
            return ResponseHelper.error(
                res,
                error.details[0].message,
                null,
                422
            );
        }

        /* -------------------------------------------------
           GET PERFORMANCE
        ------------------------------------------------- */

        const performanceData =
            await adminEmployeePerformanceService
                .getEmployeeMonthlyPerformance({
                    employeeId: value.employeeId,
                    month: value.month,
                    year: value.year,
                });

        /* -------------------------------------------------
           RESPONSE
        ------------------------------------------------- */

        return ResponseHelper.success(
            res,
            "Employee monthly performance fetched successfully.",
            performanceData
        );
    });


/* =========================================================
   GET EMPLOYEE MONTHLY HISTORY
========================================================= */

/**
 * GET /api/v1/admin/employee-performance/employees/:employeeId/history
 *
 * Params:
 * employeeId
 *
 * Query:
 * year
 */

const getEmployeeMonthlyHistory =
    asyncHandler(async (req, res) => {

        /* -------------------------------------------------
           VALIDATE PARAMS + QUERY
        ------------------------------------------------- */

        const { error, value } =
            getEmployeeMonthlyHistorySchema.validate(
                {
                    ...req.params,
                    ...req.query,
                },
                {
                    abortEarly: true,
                    convert: true,
                }
            );

        if (error) {
            return ResponseHelper.error(
                res,
                error.details[0].message,
                null,
                422
            );
        }

        /* -------------------------------------------------
           GET HISTORY
        ------------------------------------------------- */

        const historyData =
            await adminEmployeePerformanceService
                .getEmployeeMonthlyHistory({
                    employeeId: value.employeeId,
                    year: value.year,
                });

        /* -------------------------------------------------
           RESPONSE
        ------------------------------------------------- */

        return ResponseHelper.success(
            res,
            "Employee monthly performance history fetched successfully.",
            historyData
        );
    });


/* =========================================================
   GET EMPLOYEE PERFORMANCE COMPARISON
========================================================= */

/**
 * GET /api/v1/admin/employee-performance/employees/:employeeId/comparison
 *
 * Params:
 * employeeId
 *
 * Query:
 * month
 * year
 *
 * Compare selected month with previous month.
 */

const getEmployeePerformanceComparison =
    asyncHandler(async (req, res) => {

        /* -------------------------------------------------
           VALIDATE PARAMS + QUERY
        ------------------------------------------------- */

        const { error, value } =
            getEmployeePerformanceComparisonSchema.validate(
                {
                    ...req.params,
                    ...req.query,
                },
                {
                    abortEarly: true,
                    convert: true,
                }
            );

        if (error) {
            return ResponseHelper.error(
                res,
                error.details[0].message,
                null,
                422
            );
        }

        /* -------------------------------------------------
           GET COMPARISON
        ------------------------------------------------- */

        const comparisonData =
            await adminEmployeePerformanceService
                .getEmployeePerformanceComparison({
                    employeeId: value.employeeId,
                    month: value.month,
                    year: value.year,
                });

        /* -------------------------------------------------
           RESPONSE
        ------------------------------------------------- */

        return ResponseHelper.success(
            res,
            "Employee performance comparison fetched successfully.",
            comparisonData
        );
    });


/* =========================================================
   EXPORTS
========================================================= */

module.exports = {

    getDashboardData,

    getAllEmployeesMonthlyPerformance,

    getEmployeeMonthlyPerformance,

    getEmployeeMonthlyHistory,

    getEmployeePerformanceComparison,

};
