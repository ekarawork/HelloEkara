
"use strict";

const {
    adminDashboardRepository,
    adminEmployeePerformanceRepository,
} = require("../../repositories/index");

const logger = require("../../utils/winston.util");

/* =========================================================
   CONFIGURATION
========================================================= */

const APP_TIMEZONE =
    process.env.APP_TIMEZONE || "Asia/Kolkata";

/* =========================================================
   DATE HELPERS
========================================================= */

const getCurrentDate = () => {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: APP_TIMEZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());
};

/**
 * Validate month and year.
 */

const validateMonthYear = ({
    month,
    year,
}) => {
    const normalizedMonth = Number(month);
    const normalizedYear = Number(year);

    if (
        !Number.isInteger(normalizedMonth) ||
        normalizedMonth < 1 ||
        normalizedMonth > 12
    ) {
        throw new Error("Invalid month. Month must be between 1 and 12.");
    }

    if (
        !Number.isInteger(normalizedYear) ||
        normalizedYear < 2000 ||
        normalizedYear > 9999
    ) {
        throw new Error("Invalid year.");
    }

    return {
        month: normalizedMonth,
        year: normalizedYear,
    };
};

/**
 * Validate employee ID.
 */

const validateEmployeeId = (employeeId) => {
    const normalizedId = Number(employeeId);

    if (
        !Number.isSafeInteger(normalizedId) ||
        normalizedId <= 0
    ) {
        throw new Error("Invalid employee ID.");
    }

    return normalizedId;
};

/**
 * Get previous month.
 */

const getPreviousMonth = ({
    month,
    year,
}) => {
    const date = new Date(
        Date.UTC(year, month - 2, 1)
    );

    return {
        month: date.getUTCMonth() + 1,
        year: date.getUTCFullYear(),
    };
};

/**
 * Convert timestamp into application timezone date.
 */

const getDateKey = (value) => {
    if (!value) return null;

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return new Intl.DateTimeFormat("en-CA", {
        timeZone: APP_TIMEZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(date);
};

/* =========================================================
   TASK PERFORMANCE CALCULATION
========================================================= */

/**
 * Calculate performance from employee task records.
 *
 * Monthly workload:
 * createdAt
 *
 * Overdue:
 * Dynamic due_date calculation
 *
 * Completed:
 * status = COMPLETED
 *
 * Cancelled:
 * Excluded from performance denominator
 */

const calculateTaskPerformance = (
    tasks = [],
    {
        asOfDate = getCurrentDate(),
    } = {}
) => {

    const summary = {
        assigned: tasks.length,

        completed: 0,
        onTime: 0,
        lateCompleted: 0,

        pending: 0,
        overdue: 0,

        cancelled: 0,

        completionTimingUnknown: 0,
    };

    tasks.forEach((task) => {

        const status = String(
            task.status || ""
        ).toUpperCase();

        const dueDate = task.due_date;

        /* -------------------------------------------------
           CANCELLED
        ------------------------------------------------- */

        if (status === "CANCELLED") {
            summary.cancelled += 1;
            return;
        }

        /* -------------------------------------------------
           COMPLETED
        ------------------------------------------------- */

        if (status === "COMPLETED") {

            summary.completed += 1;

            const completedDate =
                getDateKey(task.completed_at);

            if (!completedDate || !dueDate) {
                summary.completionTimingUnknown += 1;
                return;
            }

            if (completedDate <= dueDate) {
                summary.onTime += 1;
            } else {
                summary.lateCompleted += 1;
            }

            return;
        }

        /* -------------------------------------------------
           DYNAMIC OVERDUE
        ------------------------------------------------- */

        if (
            dueDate &&
            dueDate < asOfDate
        ) {
            summary.overdue += 1;
            return;
        }

        /* -------------------------------------------------
           PENDING / IN PROGRESS
        ------------------------------------------------- */

        summary.pending += 1;
    });

    /* =====================================================
       PERFORMANCE DENOMINATOR
    ===================================================== */

    const eligibleTasks =
        summary.assigned - summary.cancelled;

    /* =====================================================
       COMPLETION RATE
    ===================================================== */

    const completionRate =
        eligibleTasks > 0
            ? Number(
                (
                    (summary.completed / eligibleTasks) *
                    100
                ).toFixed(2)
            )
            : 0;

    /* =====================================================
       ON-TIME RATE
    ===================================================== */

    const onTimeRate =
        summary.completed > 0
            ? Number(
                (
                    (summary.onTime / summary.completed) *
                    100
                ).toFixed(2)
            )
            : 0;

    /* =====================================================
       LATE RATE
    ===================================================== */

    const lateRate =
        summary.completed > 0
            ? Number(
                (
                    (summary.lateCompleted / summary.completed) *
                    100
                ).toFixed(2)
            )
            : 0;

    /* =====================================================
       OVERDUE RATE
    ===================================================== */

    const overdueRate =
        eligibleTasks > 0
            ? Number(
                (
                    (summary.overdue / eligibleTasks) *
                    100
                ).toFixed(2)
            )
            : 0;

    return {
        summary: {
            ...summary,
            eligibleTasks,
        },

        rates: {
            completionRate,
            onTimeRate,
            lateRate,
            overdueRate,
        },
    };
};


/* =========================================================
   MONTHLY PERFORMANCE
========================================================= */

/**
 * Get one employee's monthly performance.
 */

const getEmployeeMonthlyPerformance = async ({
    employeeId,
    month,
    year,
}) => {
    try {

        const normalizedEmployeeId =
            validateEmployeeId(employeeId);

        const normalizedDate =
            validateMonthYear({
                month,
                year,
            });

        const tasks =
            await adminEmployeePerformanceRepository
                .getEmployeeMonthlyPerformance({
                    employeeId: normalizedEmployeeId,
                    ...normalizedDate,
                });

        const performance =
            calculateTaskPerformance(tasks);

        return {
            employeeId: normalizedEmployeeId,

            month: normalizedDate.month,
            year: normalizedDate.year,

            ...performance,
        };

    } catch (error) {

        logger.error(
            `Failed to fetch employee monthly performance: ${error.message}`
        );

        throw error;
    }
};


/* =========================================================
   ALL EMPLOYEES MONTHLY PERFORMANCE
========================================================= */

/**
 * Get monthly performance of all employees.
 */


const getAllEmployeesMonthlyPerformance = async ({
    month,
    year,
}) => {
    try {

        const normalizedDate =
            validateMonthYear({
                month,
                year,
            });

        const tasks =
            await adminEmployeePerformanceRepository
                .getAllEmployeesMonthlyPerformance({
                    ...normalizedDate,
                });

        /* -------------------------------------------------
           GROUP TASKS BY EMPLOYEE
        ------------------------------------------------- */

        const employeeTaskMap = new Map();

        tasks.forEach((task) => {

            const employeeId =
                Number(task.employee_id);

            if (!employeeTaskMap.has(employeeId)) {
                employeeTaskMap.set(employeeId, []);
            }

            employeeTaskMap
                .get(employeeId)
                .push(task);
        });

        /* -------------------------------------------------
           CALCULATE EMPLOYEE PERFORMANCE
        ------------------------------------------------- */

        const employees = Array.from(
            employeeTaskMap.entries()
        ).map(([employeeId, employeeTasks]) => {

            const performance =
                calculateTaskPerformance(employeeTasks);

            // Employee details attached by repository
            const employeeInfo =
                employeeTasks[0]?.employee || null;

            return {
                employeeId,

                employeeName:
                    employeeInfo?.fullName || null,

                employeeEmail:
                    employeeInfo?.email || null,

                employeeCode:
                    employeeInfo?.employeeCode || null,

                profileImage:
                    employeeInfo?.profileImage || null,

                ...performance,
            };
        });

        /* -------------------------------------------------
           TEAM SUMMARY
        ------------------------------------------------- */

        const teamSummary = employees.reduce(
            (result, employeeData) => {

                Object.keys(result).forEach((key) => {
                    result[key] +=
                        employeeData.summary[key] || 0;
                });

                return result;

            },
            {
                assigned: 0,
                eligibleTasks: 0,

                completed: 0,
                onTime: 0,
                lateCompleted: 0,

                pending: 0,
                overdue: 0,

                cancelled: 0,
                completionTimingUnknown: 0,
            }
        );

        const teamRates =
            calculateTaskPerformance(
                employees.flatMap((item) =>
                    employeeTaskMap.get(item.employeeId)
                )
            ).rates;

        return {
            month: normalizedDate.month,
            year: normalizedDate.year,

            totalEmployees: employees.length,

            summary: teamSummary,

            rates: teamRates,

            employees,
        };

    } catch (error) {

        logger.error(
            `Failed to fetch all employees monthly performance: ${error.message}`
        );

        throw error;
    }
};



/* =========================================================
   EMPLOYEE MONTHLY HISTORY
========================================================= */

/**
 * Get one employee's yearly task performance history.
 */

const getEmployeeMonthlyHistory = async ({
    employeeId,
    year,
}) => {
    try {

        const normalizedEmployeeId =
            validateEmployeeId(employeeId);

        const normalizedYear =
            Number(year);

        if (
            !Number.isInteger(normalizedYear) ||
            normalizedYear < 2000 ||
            normalizedYear > 9999
        ) {
            throw new Error("Invalid year.");
        }

        const tasks =
            await adminEmployeePerformanceRepository
                .getEmployeeMonthlyHistory({
                    employeeId: normalizedEmployeeId,
                    year: normalizedYear,
                });

        /* -------------------------------------------------
           GROUP TASKS BY CREATED MONTH
        ------------------------------------------------- */

        const monthlyTaskMap = new Map();

        tasks.forEach((task) => {

            const createdDate =
                getDateKey(task.createdAt);

            if (!createdDate) return;

            const month =
                Number(createdDate.split("-")[1]);

            if (!monthlyTaskMap.has(month)) {
                monthlyTaskMap.set(month, []);
            }

            monthlyTaskMap
                .get(month)
                .push(task);
        });

        /* -------------------------------------------------
           BUILD 12 MONTHS HISTORY
        ------------------------------------------------- */

        const history = Array.from(
            { length: 12 },
            (_, index) => {

                const month = index + 1;

                const monthTasks =
                    monthlyTaskMap.get(month) || [];

                return {
                    month,
                    year: normalizedYear,

                    ...calculateTaskPerformance(
                        monthTasks
                    ),
                };
            }
        );

        return {
            employeeId: normalizedEmployeeId,
            year: normalizedYear,
            history,
        };

    } catch (error) {

        logger.error(
            `Failed to fetch employee monthly history: ${error.message}`
        );

        throw error;
    }
};


/* =========================================================
   EMPLOYEE PERFORMANCE COMPARISON
========================================================= */

/**
 * Compare selected month with previous month.
 */

const getEmployeePerformanceComparison = async ({
    employeeId,
    month,
    year,
}) => {
    try {

        const normalizedEmployeeId =
            validateEmployeeId(employeeId);

        const currentDate =
            validateMonthYear({
                month,
                year,
            });

        const previousDate =
            getPreviousMonth(currentDate);

        const comparisonData =
            await adminEmployeePerformanceRepository
                .getEmployeePerformanceComparison({
                    employeeId: normalizedEmployeeId,
                    ...currentDate,
                });

        const currentPerformance =
            calculateTaskPerformance(
                comparisonData.currentMonthTasks
            );

        const previousPerformance =
            calculateTaskPerformance(
                comparisonData.previousMonthTasks
            );

        /* -------------------------------------------------
           RATE DIFFERENCE
        ------------------------------------------------- */

        const completionRateChange =
            Number(
                (
                    currentPerformance.rates.completionRate -
                    previousPerformance.rates.completionRate
                ).toFixed(2)
            );

        const onTimeRateChange =
            Number(
                (
                    currentPerformance.rates.onTimeRate -
                    previousPerformance.rates.onTimeRate
                ).toFixed(2)
            );

        const overdueChange =
            currentPerformance.summary.overdue -
            previousPerformance.summary.overdue;

        /* -------------------------------------------------
           TREND
        ------------------------------------------------- */

        let trend = "STABLE";

        if (
            completionRateChange > 0 &&
            onTimeRateChange >= 0 &&
            overdueChange <= 0
        ) {
            trend = "IMPROVING";
        } else if (
            completionRateChange < 0 ||
            onTimeRateChange < 0 ||
            overdueChange > 0
        ) {
            trend = "DECLINING";
        }

        return {
            employeeId: normalizedEmployeeId,

            currentMonth: {
                ...currentDate,
                ...currentPerformance,
            },

            previousMonth: {
                ...previousDate,
                ...previousPerformance,
            },

            changes: {
                completionRateChange,
                onTimeRateChange,
                overdueChange,
            },

            trend,
        };

    } catch (error) {

        logger.error(
            `Failed to compare employee performance: ${error.message}`
        );

        throw error;
    }
};


/* =========================================================
   ADMIN DASHBOARD
========================================================= */

/**
 * Existing admin dashboard service.
 */

const getDashboardData = async (query = {}) => {
    try {

        let days = Number(query.days);

        if (!Number.isFinite(days) || days <= 0) {
            days = 7;
        }

        days = Math.min(
            Math.max(Math.floor(days), 1),
            365
        );

        const dashboardData =
            await adminDashboardRepository.getDashboardData({
                days,
            });

        return dashboardData;

    } catch (error) {

        logger.error(
            `Failed to fetch admin dashboard data: ${error.message}`
        );

        throw error;
    }
};


/* =========================================================
   EXPORTS
========================================================= */

module.exports = {

    getDashboardData,

    getEmployeeMonthlyPerformance,

    getAllEmployeesMonthlyPerformance,

    getEmployeeMonthlyHistory,

    getEmployeePerformanceComparison,

};
