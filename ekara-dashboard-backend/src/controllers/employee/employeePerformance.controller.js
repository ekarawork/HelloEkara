
"use strict";

const ResponseHelper = require("../../helpers/response.helper");
const asyncHandler = require("../../middleware/asyncHandler");

const {
    employeeDashboardService,
    employeePerformanceService,
} = require("../../services/index");

const {
    employeeDashboardQuerySchema,
    employeeMonthlyPerformanceSchema,
    employeeMonthlyHistorySchema,
    employeePerformanceComparisonSchema,
} = require("../../validations/employee/employeePerformance.validation");

const {
    employee,
} = require("../../database/models");

/* =========================================================
   Helpers
========================================================= */

/**
 * Validate request data using Joi schema.
 */
const validateRequest = (schema, data) => {
    const {
        error,
        value,
    } = schema.validate(data, {
        abortEarly: true,
        convert: true,
    });

    if (error) {
        return {
            error: error.details[0].message,
            value: null,
        };
    }

    return {
        error: null,
        value,
    };
};

/**
 * Resolve employees.id from logged-in users.id.
 *
 * req.user.id belongs to users table.
 * employee_tasks.employee_id belongs to employees table.
 */
const getAuthenticatedEmployeeId = async (req) => {
    const userId = req.user?.id;

    if (!userId) {
        return null;
    }

    const employeeRecord = await employee.findOne({
        where: {
            user_id: userId,
            status: "ACTIVE",
        },
        attributes: [
            "id",
            "user_id",
        ],
    });

    return employeeRecord?.id || null;
};

/**
 * Resolve authenticated employee or send error response.
 */
const resolveEmployee = async (req, res) => {
    const employeeId = await getAuthenticatedEmployeeId(req);

    if (!employeeId) {
        ResponseHelper.error(
            res,
            "Employee profile not found or inactive.",
            null,
            403
        );

        return null;
    }

    return employeeId;
};

/* =========================================================
   Employee Dashboard
========================================================= */

/**
 * Get employee dashboard.
 *
 * GET /api/v1/employee/dashboard
 *
 * Query:
 * - recent_limit
 * - upcoming_limit
 * - overdue_limit
 */
const getDashboard = asyncHandler(async (req, res) => {
    const {
        error,
        value,
    } = validateRequest(
        employeeDashboardQuerySchema,
        req.query
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error,
            null,
            422
        );
    }

    const employeeId = await resolveEmployee(req, res);

    if (!employeeId) {
        return;
    }

    const dashboard = await employeeDashboardService.getDashboard({
        employeeId,
        recentLimit: value.recent_limit,
        upcomingLimit: value.upcoming_limit,
        overdueLimit: value.overdue_limit,
    });

    return ResponseHelper.success(
        res,
        "Employee dashboard fetched successfully.",
        dashboard,
        200
    );
});

/* =========================================================
   Employee Monthly Performance
========================================================= */

/**
 * Get authenticated employee's monthly performance.
 *
 * GET /api/v1/employee/performance/monthly
 *
 * Query:
 * - month (optional)
 * - year (optional)
 *
 * Defaults are handled by the service.
 */
const getMonthlyPerformance = asyncHandler(async (req, res) => {
    const {
        error,
        value,
    } = validateRequest(
        employeeMonthlyPerformanceSchema,
        req.query
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error,
            null,
            422
        );
    }

    const employeeId = await resolveEmployee(req, res);

    if (!employeeId) {
        return;
    }

    const performance =
        await employeePerformanceService.getMonthlyPerformance({
            employeeId,
            month: value.month,
            year: value.year,
        });

    return ResponseHelper.success(
        res,
        "Employee monthly performance fetched successfully.",
        performance,
        200
    );
});

/* =========================================================
   Employee Monthly Performance History
========================================================= */

/**
 * Get authenticated employee's monthly performance history.
 *
 * GET /api/v1/employee/performance/history
 *
 * Query:
 * - year (optional)
 */
const getMonthlyHistory = asyncHandler(async (req, res) => {
    const {
        error,
        value,
    } = validateRequest(
        employeeMonthlyHistorySchema,
        req.query
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error,
            null,
            422
        );
    }

    const employeeId = await resolveEmployee(req, res);

    if (!employeeId) {
        return;
    }

    const history =
        await employeePerformanceService.getMonthlyHistory({
            employeeId,
            year: value.year,
        });

    return ResponseHelper.success(
        res,
        "Employee monthly performance history fetched successfully.",
        history,
        200
    );
});

/* =========================================================
   Employee Performance Comparison
========================================================= */

/**
 * Compare authenticated employee's selected month
 * with the previous month.
 *
 * GET /api/v1/employee/performance/comparison
 *
 * Query:
 * - month (optional)
 * - year (optional)
 */
const getPerformanceComparison = asyncHandler(async (req, res) => {
    const {
        error,
        value,
    } = validateRequest(
        employeePerformanceComparisonSchema,
        req.query
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error,
            null,
            422
        );
    }

    const employeeId = await resolveEmployee(req, res);

    if (!employeeId) {
        return;
    }

    const comparison =
        await employeePerformanceService.getPerformanceComparison({
            employeeId,
            month: value.month,
            year: value.year,
        });

    return ResponseHelper.success(
        res,
        "Employee performance comparison fetched successfully.",
        comparison,
        200
    );
});

/* =========================================================
   Exports
========================================================= */

module.exports = {
    getDashboard,

    getMonthlyPerformance,
    getMonthlyHistory,
    getPerformanceComparison,
};
