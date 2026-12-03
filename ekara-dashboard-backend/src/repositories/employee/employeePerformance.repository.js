
"use strict";

const {
    employee_task,
} = require("../../database/models");

const {
    Op,
    Sequelize,
} = require("sequelize");


/* =========================================================
   EMPLOYEE TASK ATTRIBUTES
========================================================= */

const EMPLOYEE_TASK_ATTRIBUTES = [
    "id",
    "uuid",
    "employee_id",
    "title",
    "description",
    "category",
    "priority",
    "status",
    "task_date",
    "due_date",
    "reminder_at",
    "completed_at",
    "notes",
    "createdAt",
    "updatedAt",
];


/* =========================================================
   EMPLOYEE PERFORMANCE ATTRIBUTES
========================================================= */

const EMPLOYEE_PERFORMANCE_ATTRIBUTES = [
    "id",
    "uuid",
    "employee_id",
    "title",
    "description",
    "category",
    "priority",
    "status",
    "task_date",
    "due_date",
    "completed_at",
    "createdAt",
    "updatedAt",
];


/* =========================================================
   EMPLOYEE TASK SUMMARY
========================================================= */

/**
 * Get task summary for a specific employee.
 *
 * Uses employee_tasks table.
 *
 * Mapping:
 * PENDING     -> todoTasks
 * IN_PROGRESS -> inProgressTasks
 * COMPLETED   -> completedTasks
 */

const getEmployeeTaskSummary = async (
    employeeId,
    options = {}
) => {

    const where = {
        employee_id: employeeId,
        ...options.taskWhere,
    };

    const result = await employee_task.findOne({
        where,

        attributes: [
            [
                Sequelize.fn(
                    "COUNT",
                    Sequelize.col("id")
                ),
                "totalTasks",
            ],
            [
                Sequelize.fn(
                    "SUM",
                    Sequelize.literal(
                        "CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END"
                    )
                ),
                "todoTasks",
            ],
            [
                Sequelize.fn(
                    "SUM",
                    Sequelize.literal(
                        "CASE WHEN status = 'IN_PROGRESS' THEN 1 ELSE 0 END"
                    )
                ),
                "inProgressTasks",
            ],
            [
                Sequelize.fn(
                    "SUM",
                    Sequelize.literal(
                        "CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END"
                    )
                ),
                "completedTasks",
            ],
        ],

        raw: true,
    });

    return {
        totalTasks: Number(
            result?.totalTasks || 0
        ),

        todoTasks: Number(
            result?.todoTasks || 0
        ),

        inProgressTasks: Number(
            result?.inProgressTasks || 0
        ),

        inReviewTasks: 0,

        completedTasks: Number(
            result?.completedTasks || 0
        ),
    };
};


/* =========================================================
   RECENT ASSIGNED TASKS
========================================================= */

/**
 * Get recently created tasks for an employee.
 */

const getRecentEmployeeTasks = async ({
    employeeId,
    limit = 5,
} = {}) => {

    return employee_task.findAll({

        attributes: EMPLOYEE_TASK_ATTRIBUTES,

        where: {
            employee_id: employeeId,
        },

        order: [
            ["createdAt", "DESC"],
        ],

        limit,

    });
};


/* =========================================================
   UPCOMING DEADLINES
========================================================= */

/**
 * Get upcoming tasks for an employee.
 *
 * Includes:
 * - Tasks due today or within the requested date range.
 * - Excludes COMPLETED tasks.
 * - Excludes CANCELLED tasks.
 */

const getUpcomingEmployeeTasks = async ({
    employeeId,
    fromDate,
    toDate,
    limit = 5,
} = {}) => {

    return employee_task.findAll({

        attributes: EMPLOYEE_TASK_ATTRIBUTES,

        where: {
            employee_id: employeeId,

            due_date: {
                [Op.between]: [
                    fromDate,
                    toDate,
                ],
            },

            status: {
                [Op.notIn]: [
                    "COMPLETED",
                    "CANCELLED",
                ],
            },
        },

        order: [
            ["due_date", "ASC"],
            ["priority", "DESC"],
        ],

        limit,

    });
};


/* =========================================================
   OVERDUE TASKS
========================================================= */

/**
 * Get overdue tasks for an employee.
 *
 * Overdue means:
 * - due_date is before today.
 * - Status is not COMPLETED.
 * - Status is not CANCELLED.
 *
 * Overdue is calculated dynamically.
 */

const getOverdueEmployeeTasks = async ({
    employeeId,
    today,
    limit = 5,
} = {}) => {

    return employee_task.findAll({

        attributes: EMPLOYEE_TASK_ATTRIBUTES,

        where: {
            employee_id: employeeId,

            due_date: {
                [Op.lt]: today,
            },

            status: {
                [Op.notIn]: [
                    "COMPLETED",
                    "CANCELLED",
                ],
            },
        },

        order: [
            ["due_date", "ASC"],
            ["priority", "DESC"],
        ],

        limit,

    });
};


/* =========================================================
   TASK STATUS OVERVIEW
========================================================= */

/**
 * Get task count grouped by status.
 *
 * Legacy dashboard compatibility:
 * PENDING -> TODO
 */

const getEmployeeTaskStatusOverview = async (
    employeeId
) => {

    const result = await employee_task.findAll({

        where: {
            employee_id: employeeId,
        },

        attributes: [
            "status",

            [
                Sequelize.fn(
                    "COUNT",
                    Sequelize.col("id")
                ),
                "count",
            ],
        ],

        group: [
            "status",
        ],

        raw: true,

    });

    const overview = {
        TODO: 0,
        IN_PROGRESS: 0,
        IN_REVIEW: 0,
        COMPLETED: 0,
    };

    result.forEach((item) => {

        const count = Number(
            item.count || 0
        );

        if (item.status === "PENDING") {
            overview.TODO = count;
        }

        if (item.status === "IN_PROGRESS") {
            overview.IN_PROGRESS = count;
        }

        if (item.status === "COMPLETED") {
            overview.COMPLETED = count;
        }

    });

    return overview;
};


/* =========================================================
   GET EMPLOYEE PERFORMANCE TASKS
========================================================= */

/**
 * Fetch performance tasks for a specific employee.
 *
 * Options:
 * employeeId
 * startDateTime
 * endDateTime
 *
 * Monthly workload is based on createdAt.
 *
 * endDateTime is exclusive.
 */

const getEmployeeTaskPerformance = async ({
    employeeId,
    startDateTime,
    endDateTime,
} = {}) => {

    if (!employeeId) {
        throw new Error(
            "Employee ID is required."
        );
    }

    const where = {
        employee_id: employeeId,
    };

    if (startDateTime || endDateTime) {

        where.createdAt = {};

        if (startDateTime) {
            where.createdAt[Op.gte] =
                startDateTime;
        }

        if (endDateTime) {
            where.createdAt[Op.lt] =
                endDateTime;
        }

    }

    return employee_task.findAll({

        attributes:
            EMPLOYEE_PERFORMANCE_ATTRIBUTES,

        where,

        order: [
            ["createdAt", "ASC"],
        ],

        raw: true,

    });
};


/* =========================================================
   GET EMPLOYEE MONTHLY PERFORMANCE TASKS
========================================================= */

/**
 * Fetch tasks created during selected month.
 *
 * Monthly workload is based on createdAt.
 */

const getEmployeeMonthlyPerformance = async ({
    employeeId,
    startDateTime,
    endDateTime,
} = {}) => {

    return getEmployeeTaskPerformance({
        employeeId,
        startDateTime,
        endDateTime,
    });
};


/* =========================================================
   GET EMPLOYEE YEARLY PERFORMANCE TASKS
========================================================= */

/**
 * Fetch all tasks created during selected year.
 *
 * Used for monthly performance history.
 */

const getEmployeeMonthlyHistory = async ({
    employeeId,
    startDateTime,
    endDateTime,
} = {}) => {

    return getEmployeeTaskPerformance({
        employeeId,
        startDateTime,
        endDateTime,
    });
};


/* =========================================================
   GET EMPLOYEE PERFORMANCE COMPARISON
========================================================= */

/**
 * Fetch current and previous month tasks.
 *
 * Both periods are filtered using createdAt.
 */

const getEmployeePerformanceComparison = async ({
    employeeId,

    currentStartDateTime,
    currentEndDateTime,

    previousStartDateTime,
    previousEndDateTime,
} = {}) => {

    if (!employeeId) {
        throw new Error(
            "Employee ID is required."
        );
    }

    const [
        currentMonthTasks,
        previousMonthTasks,
    ] = await Promise.all([

        getEmployeeTaskPerformance({
            employeeId,
            startDateTime: currentStartDateTime,
            endDateTime: currentEndDateTime,
        }),

        getEmployeeTaskPerformance({
            employeeId,
            startDateTime: previousStartDateTime,
            endDateTime: previousEndDateTime,
        }),

    ]);

    return {
        currentMonthTasks,
        previousMonthTasks,
    };
};


/* =========================================================
   EXPORTS
========================================================= */

module.exports = {

    // Employee dashboard methods
    getEmployeeTaskSummary,
    getRecentEmployeeTasks,
    getUpcomingEmployeeTasks,
    getOverdueEmployeeTasks,
    getEmployeeTaskStatusOverview,

    // Employee performance methods
    getEmployeeTaskPerformance,
    getEmployeeMonthlyPerformance,
    getEmployeeMonthlyHistory,
    getEmployeePerformanceComparison,

};
