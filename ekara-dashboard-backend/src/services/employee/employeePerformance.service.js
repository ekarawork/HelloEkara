
"use strict";

const {
    employeePerformanceRepository,
} = require("../../repositories/index");

const ApiError = require("../../utils/ApiError");

const logger = require("../../utils/winston.util");


/* =========================================================
   CONSTANTS
========================================================= */

const DEFAULT_RECENT_TASKS_LIMIT = 5;
const DEFAULT_UPCOMING_TASKS_LIMIT = 5;
const DEFAULT_OVERDUE_TASKS_LIMIT = 5;

const APP_TIMEZONE =
    process.env.APP_TIMEZONE || "Asia/Kolkata";


/* =========================================================
   HELPERS
========================================================= */

/**
 * Convert value into a positive integer.
 */

const toPositiveInteger = (
    value,
    fallback = null
) => {
    const number = Number(value);

    if (!Number.isInteger(number) || number <= 0) {
        return fallback;
    }

    return number;
};


/**
 * Normalize limit.
 */

const normalizeLimit = (
    value,
    fallback = 5,
    max = 20
) => {
    const normalizedValue = toPositiveInteger(
        value,
        fallback
    );

    return Math.min(
        max,
        Math.max(1, normalizedValue)
    );
};


/**
 * Validate authenticated employee ID.
 */

const validateEmployeeId = (employeeId) => {
    const normalizedEmployeeId = toPositiveInteger(
        employeeId
    );

    if (!normalizedEmployeeId) {
        throw new ApiError(
            401,
            "Authenticated employee is required."
        );
    }

    return normalizedEmployeeId;
};


/**
 * Get date parts in configured timezone.
 */

const getDateParts = (date = new Date()) => {
    const parts = new Intl.DateTimeFormat(
        "en-CA",
        {
            timeZone: APP_TIMEZONE,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }
    ).formatToParts(date);

    const values = {};

    parts.forEach((part) => {
        if (part.type !== "literal") {
            values[part.type] = part.value;
        }
    });

    return {
        year: Number(values.year),
        month: Number(values.month),
        day: Number(values.day),
        date: `${values.year}-${values.month}-${values.day}`,
    };
};


/**
 * Get today's date in configured timezone.
 */

const getTodayDate = () => {
    return getDateParts().date;
};


/**
 * Get date after a specific number of days.
 */

const getDateAfterDays = (
    date,
    days
) => {
    const [year, month, day] = date
        .split("-")
        .map(Number);

    const result = new Date(
        Date.UTC(year, month - 1, day + days)
    );

    return [
        result.getUTCFullYear(),
        String(result.getUTCMonth() + 1).padStart(2, "0"),
        String(result.getUTCDate()).padStart(2, "0"),
    ].join("-");
};


/**
 * Convert local date/time in APP_TIMEZONE to UTC Date.
 *
 * Used to create accurate monthly database boundaries.
 */

const zonedDateTimeToUTC = (
    year,
    month,
    day
) => {
    const targetUTC = Date.UTC(
        year,
        month - 1,
        day,
        0,
        0,
        0
    );

    let result = targetUTC;

    for (let i = 0; i < 3; i++) {
        const formatted = new Intl.DateTimeFormat(
            "en-US",
            {
                timeZone: APP_TIMEZONE,
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hourCycle: "h23",
            }
        ).formatToParts(new Date(result));

        const values = {};

        formatted.forEach((part) => {
            if (part.type !== "literal") {
                values[part.type] = Number(part.value);
            }
        });

        const representedUTC = Date.UTC(
            values.year,
            values.month - 1,
            values.day,
            values.hour,
            values.minute,
            values.second
        );

        result += targetUTC - representedUTC;
    }

    return new Date(result);
};


/**
 * Get monthly date boundaries.
 *
 * End date is exclusive.
 */

const getMonthDateRange = (
    month,
    year
) => {
    const startDateTime = zonedDateTimeToUTC(
        year,
        month,
        1
    );

    const nextMonth = new Date(
        Date.UTC(year, month, 1)
    );

    const endDateTime = zonedDateTimeToUTC(
        nextMonth.getUTCFullYear(),
        nextMonth.getUTCMonth() + 1,
        1
    );

    return {
        startDateTime,
        endDateTime,
    };
};


/**
 * Validate month and year.
 */

const validateMonthYear = ({
    month,
    year,
} = {}) => {
    const normalizedMonth = Number(month);
    const normalizedYear = Number(year);

    if (
        !Number.isInteger(normalizedMonth) ||
        normalizedMonth < 1 ||
        normalizedMonth > 12
    ) {
        throw new ApiError(
            422,
            "Month must be between 1 and 12."
        );
    }

    if (
        !Number.isInteger(normalizedYear) ||
        normalizedYear < 2000 ||
        normalizedYear > 2100
    ) {
        throw new ApiError(
            422,
            "Please provide a valid year."
        );
    }

    return {
        month: normalizedMonth,
        year: normalizedYear,
    };
};


/**
 * Get previous month and year.
 */

const getPreviousMonth = (
    month,
    year
) => {
    const date = new Date(
        Date.UTC(year, month - 2, 1)
    );

    return {
        month: date.getUTCMonth() + 1,
        year: date.getUTCFullYear(),
    };
};


/**
 * Get local date string from a date value.
 */

const getDateKey = (value) => {
    if (!value) {
        return null;
    }

    if (
        typeof value === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return value;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return getDateParts(date).date;
};


/* =========================================================
   DASHBOARD TASK SANITIZATION
========================================================= */

/**
 * Sanitize employee task object.
 *
 * Uses actual employee_task model fields.
 */

const sanitizeDashboardTask = (taskData) => {
    if (!taskData) {
        return taskData;
    }

    const task =
        typeof taskData.toJSON === "function"
            ? taskData.toJSON()
            : { ...taskData };

    return {
        id: task.id,
        uuid: task.uuid,
        employee_id: task.employee_id,
        title: task.title,
        description: task.description,
        category: task.category,
        priority: task.priority,
        status: task.status,
        task_date: task.task_date,
        due_date: task.due_date,
        reminder_at: task.reminder_at,
        completed_at: task.completed_at,
        notes: task.notes,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
    };
};


/**
 * Sanitize task rows.
 */

const sanitizeDashboardTasks = (tasks = []) => {
    return tasks.map(sanitizeDashboardTask);
};


/**
 * Normalize summary values.
 */

const normalizeSummary = (summary = {}) => {
    return {
        totalTasks: Number(summary.totalTasks || 0),
        todoTasks: Number(summary.todoTasks || 0),
        inProgressTasks: Number(
            summary.inProgressTasks || 0
        ),
        inReviewTasks: Number(
            summary.inReviewTasks || 0
        ),
        completedTasks: Number(
            summary.completedTasks || 0
        ),
    };
};


/**
 * Normalize status overview.
 */

const normalizeStatusOverview = (overview = {}) => {
    return {
        TODO: Number(overview.TODO || 0),
        IN_PROGRESS: Number(
            overview.IN_PROGRESS || 0
        ),
        IN_REVIEW: Number(
            overview.IN_REVIEW || 0
        ),
        COMPLETED: Number(
            overview.COMPLETED || 0
        ),
    };
};


/* =========================================================
   PERFORMANCE CALCULATION
========================================================= */

/**
 * Calculate employee task performance.
 *
 * Rules:
 * - Assigned: all tasks in selected createdAt period.
 * - Completed: status COMPLETED.
 * - On time: completed_at <= due_date.
 * - Late: completed_at > due_date.
 * - Overdue: due_date before today and not completed/cancelled.
 * - Cancelled excluded from completion denominator.
 */

const calculateTaskPerformance = (
    tasks = [],
    {
        asOfDate = getTodayDate(),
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
        const status = task.status;

        if (status === "CANCELLED") {
            summary.cancelled += 1;
            return;
        }

        if (status === "COMPLETED") {
            summary.completed += 1;

            const completedDate = getDateKey(
                task.completed_at
            );

            const dueDate = getDateKey(
                task.due_date
            );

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

        const dueDate = getDateKey(task.due_date);

        if (dueDate && dueDate < asOfDate) {
            summary.overdue += 1;
        } else {
            summary.pending += 1;
        }
    });

    const eligibleTasks =
        summary.assigned - summary.cancelled;

    const completionRate = eligibleTasks > 0
        ? (summary.completed / eligibleTasks) * 100
        : 0;

    const onTimeRate = summary.completed > 0
        ? (summary.onTime / summary.completed) * 100
        : 0;

    const lateRate = summary.completed > 0
        ? (
            summary.lateCompleted /
            summary.completed
        ) * 100
        : 0;

    const overdueRate = eligibleTasks > 0
        ? (summary.overdue / eligibleTasks) * 100
        : 0;

    return {
        ...summary,

        eligibleTasks,

        completionRate: Number(
            completionRate.toFixed(2)
        ),

        onTimeRate: Number(
            onTimeRate.toFixed(2)
        ),

        lateRate: Number(
            lateRate.toFixed(2)
        ),

        overdueRate: Number(
            overdueRate.toFixed(2)
        ),
    };
};


/* =========================================================
   PERFORMANCE TASK FETCHER
========================================================= */

/**
 * Fetch monthly performance tasks.
 */

const fetchMonthlyTasks = async ({
    employeeId,
    month,
    year,
}) => {
    const range = getMonthDateRange(
        month,
        year
    );

    return employeePerformanceRepository
        .getEmployeeMonthlyPerformance({
            employeeId,
            ...range,
        });
};


/* =========================================================
   GET EMPLOYEE DASHBOARD
========================================================= */

/**
 * Get dashboard data for logged-in employee.
 *
 * Includes:
 * - Task summary
 * - Recent tasks
 * - Upcoming deadlines
 * - Overdue tasks
 * - Task status overview
 */

const getDashboard = async ({
    employeeId,
    recentLimit = DEFAULT_RECENT_TASKS_LIMIT,
    upcomingLimit = DEFAULT_UPCOMING_TASKS_LIMIT,
    overdueLimit = DEFAULT_OVERDUE_TASKS_LIMIT,
} = {}) => {
    const normalizedEmployeeId = validateEmployeeId(
        employeeId
    );

    const normalizedRecentLimit = normalizeLimit(
        recentLimit,
        DEFAULT_RECENT_TASKS_LIMIT
    );

    const normalizedUpcomingLimit = normalizeLimit(
        upcomingLimit,
        DEFAULT_UPCOMING_TASKS_LIMIT
    );

    const normalizedOverdueLimit = normalizeLimit(
        overdueLimit,
        DEFAULT_OVERDUE_TASKS_LIMIT
    );

    const today = getTodayDate();

    const upcomingDate = getDateAfterDays(
        today,
        7
    );

    try {
        const [
            summary,
            recentTasks,
            upcomingTasks,
            overdueTasks,
            statusOverview,
        ] = await Promise.all([

            employeePerformanceRepository
                .getEmployeeTaskSummary(
                    normalizedEmployeeId
                ),

            employeePerformanceRepository
                .getRecentEmployeeTasks({
                    employeeId: normalizedEmployeeId,
                    limit: normalizedRecentLimit,
                }),

            employeePerformanceRepository
                .getUpcomingEmployeeTasks({
                    employeeId: normalizedEmployeeId,
                    fromDate: today,
                    toDate: upcomingDate,
                    limit: normalizedUpcomingLimit,
                }),

            employeePerformanceRepository
                .getOverdueEmployeeTasks({
                    employeeId: normalizedEmployeeId,
                    today,
                    limit: normalizedOverdueLimit,
                }),

            employeePerformanceRepository
                .getEmployeeTaskStatusOverview(
                    normalizedEmployeeId
                ),

        ]);

        return {
            summary: normalizeSummary(summary),

            recentTasks: sanitizeDashboardTasks(
                recentTasks
            ),

            upcomingDeadlines: sanitizeDashboardTasks(
                upcomingTasks
            ),

            overdueTasks: sanitizeDashboardTasks(
                overdueTasks
            ),

            taskStatusOverview: normalizeStatusOverview(
                statusOverview
            ),

            meta: {
                today,
                upcomingUntil: upcomingDate,
                timezone: APP_TIMEZONE,
            },
        };

    } catch (error) {
        logger.error(
            "Failed to load employee dashboard",
            {
                employeeId: normalizedEmployeeId,
                error: error.message,
                stack: error.stack,
            }
        );

        throw error;
    }
};


/* =========================================================
   GET EMPLOYEE MONTHLY PERFORMANCE
========================================================= */

/**
 * Get logged-in employee's monthly performance.
 */

const getMonthlyPerformance = async ({
    employeeId,
    month,
    year,
} = {}) => {
    const normalizedEmployeeId = validateEmployeeId(
        employeeId
    );

    const validated = validateMonthYear({
        month,
        year,
    });

    try {
        const tasks = await fetchMonthlyTasks({
            employeeId: normalizedEmployeeId,
            ...validated,
        });

        return {
            employeeId: normalizedEmployeeId,

            month: validated.month,
            year: validated.year,

            summary: calculateTaskPerformance(
                tasks,
                {
                    asOfDate: getTodayDate(),
                }
            ),

            tasks: sanitizeDashboardTasks(tasks),

            meta: {
                timezone: APP_TIMEZONE,
                workloadBasedOn: "createdAt",
            },
        };

    } catch (error) {
        logger.error(
            "Failed to load employee monthly performance",
            {
                employeeId: normalizedEmployeeId,
                month: validated.month,
                year: validated.year,
                error: error.message,
                stack: error.stack,
            }
        );

        throw error;
    }
};


/* =========================================================
   GET EMPLOYEE MONTHLY HISTORY
========================================================= */

/**
 * Get employee's monthly performance history.
 *
 * Returns all 12 months.
 */

const getMonthlyHistory = async ({
    employeeId,
    year,
} = {}) => {
    const normalizedEmployeeId = validateEmployeeId(
        employeeId
    );

    const normalizedYear = Number(year);

    if (
        !Number.isInteger(normalizedYear) ||
        normalizedYear < 2000 ||
        normalizedYear > 2100
    ) {
        throw new ApiError(
            422,
            "Please provide a valid year."
        );
    }

    try {
        const startDateTime = zonedDateTimeToUTC(
            normalizedYear,
            1,
            1
        );

        const endDateTime = zonedDateTimeToUTC(
            normalizedYear + 1,
            1,
            1
        );

        const tasks =
            await employeePerformanceRepository
                .getEmployeeMonthlyHistory({
                    employeeId: normalizedEmployeeId,
                    startDateTime,
                    endDateTime,
                });

        const monthlyTasks = new Map();

        for (let month = 1; month <= 12; month++) {
            monthlyTasks.set(month, []);
        }

        tasks.forEach((task) => {
            const createdDate = getDateParts(
                new Date(task.createdAt)
            );

            if (createdDate.year === normalizedYear) {
                monthlyTasks
                    .get(createdDate.month)
                    .push(task);
            }
        });

        const history = [];

        for (let month = 1; month <= 12; month++) {
            const monthTasks = monthlyTasks.get(month);

            history.push({
                month,
                year: normalizedYear,

                summary: calculateTaskPerformance(
                    monthTasks,
                    {
                        asOfDate: getTodayDate(),
                    }
                ),
            });
        }

        return {
            employeeId: normalizedEmployeeId,
            year: normalizedYear,
            history,

            meta: {
                timezone: APP_TIMEZONE,
                workloadBasedOn: "createdAt",
                totalMonths: 12,
            },
        };

    } catch (error) {
        logger.error(
            "Failed to load employee monthly history",
            {
                employeeId: normalizedEmployeeId,
                year: normalizedYear,
                error: error.message,
                stack: error.stack,
            }
        );

        throw error;
    }
};


/* =========================================================
   GET EMPLOYEE PERFORMANCE COMPARISON
========================================================= */

/**
 * Compare selected month with previous month.
 */

const getPerformanceComparison = async ({
    employeeId,
    month,
    year,
} = {}) => {
    const normalizedEmployeeId = validateEmployeeId(
        employeeId
    );

    const currentPeriod = validateMonthYear({
        month,
        year,
    });

    const previousPeriod = getPreviousMonth(
        currentPeriod.month,
        currentPeriod.year
    );

    try {
        const currentRange = getMonthDateRange(
            currentPeriod.month,
            currentPeriod.year
        );

        const previousRange = getMonthDateRange(
            previousPeriod.month,
            previousPeriod.year
        );

        const {
            currentMonthTasks,
            previousMonthTasks,
        } = await employeePerformanceRepository
            .getEmployeePerformanceComparison({

                employeeId: normalizedEmployeeId,

                currentStartDateTime:
                    currentRange.startDateTime,

                currentEndDateTime:
                    currentRange.endDateTime,

                previousStartDateTime:
                    previousRange.startDateTime,

                previousEndDateTime:
                    previousRange.endDateTime,

            });

        const currentSummary =
            calculateTaskPerformance(
                currentMonthTasks,
                {
                    asOfDate: getTodayDate(),
                }
            );

        const previousSummary =
            calculateTaskPerformance(
                previousMonthTasks,
                {
                    asOfDate: getTodayDate(),
                }
            );

        const completionRateChange =
            Number((
                currentSummary.completionRate -
                previousSummary.completionRate
            ).toFixed(2));

        const onTimeRateChange =
            Number((
                currentSummary.onTimeRate -
                previousSummary.onTimeRate
            ).toFixed(2));

        const overdueRateChange =
            Number((
                currentSummary.overdueRate -
                previousSummary.overdueRate
            ).toFixed(2));

        let trend = "STABLE";

        if (
            previousSummary.assigned === 0 &&
            currentSummary.assigned === 0
        ) {
            trend = "NO_DATA";
        } else if (
            completionRateChange > 0 &&
            onTimeRateChange >= 0 &&
            overdueRateChange <= 0
        ) {
            trend = "IMPROVING";
        } else if (
            completionRateChange < 0 ||
            onTimeRateChange < 0 ||
            overdueRateChange > 0
        ) {
            trend = "DECLINING";
        }

        return {
            employeeId: normalizedEmployeeId,

            currentMonth: {
                ...currentPeriod,
                summary: currentSummary,
            },

            previousMonth: {
                ...previousPeriod,
                summary: previousSummary,
            },

            changes: {
                completionRate: completionRateChange,
                onTimeRate: onTimeRateChange,
                overdueRate: overdueRateChange,
            },

            trend,

            meta: {
                timezone: APP_TIMEZONE,
                workloadBasedOn: "createdAt",
            },
        };

    } catch (error) {
        logger.error(
            "Failed to compare employee performance",
            {
                employeeId: normalizedEmployeeId,
                month: currentPeriod.month,
                year: currentPeriod.year,
                error: error.message,
                stack: error.stack,
            }
        );

        throw error;
    }
};


/* =========================================================
   EXPORTS
========================================================= */

module.exports = {

    // Dashboard
    getDashboard,

    // Employee performance
    getMonthlyPerformance,
    getMonthlyHistory,
    getPerformanceComparison,

    // Helpers
    validateEmployeeId,
    validateMonthYear,
    calculateTaskPerformance,

    sanitizeDashboardTask,
    sanitizeDashboardTasks,

    getTodayDate,
    getDateAfterDays,
    getMonthDateRange,
    getPreviousMonth,

};
