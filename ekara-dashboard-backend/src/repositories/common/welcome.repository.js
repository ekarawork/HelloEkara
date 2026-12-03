
"use strict";

const {
    Op,
    fn,
    col,
} = require("sequelize");

const {
    user_welcome_history,
    client_performance_daily,
    client_service,
    task_assignment,
} = require("../../database/models");

/* =========================================================
   WELCOME HISTORY
========================================================= */

/* =========================================================
   GET WELCOME HISTORY
========================================================= */

const getWelcomeHistory = async (
    userId,
    welcomeType,
    periodKey
) => {
    return await user_welcome_history.findOne({
        where: {
            user_id: userId,
            welcome_type: welcomeType,
            period_key: periodKey,
        },

        raw: true,
    });
};

/* =========================================================
   CREATE WELCOME HISTORY
========================================================= */

const createWelcomeHistory = async ({
    userId,
    welcomeType,
    periodKey,
}) => {
    return await user_welcome_history.create({
        user_id: userId,
        welcome_type: welcomeType,
        period_key: periodKey,
        shown_at: new Date(),
    });
};

/* =========================================================
   CLIENT MONTHLY PERFORMANCE
========================================================= */

/* =========================================================
   GET CLIENT MONTHLY PERFORMANCE
========================================================= */

const getClientMonthlyPerformance = async (
    clientId,
    {
        startDate,
        endDate,
    } = {}
) => {
    const where = {
        client_id: clientId,
    };

    /* =====================================================
       DATE FILTER
    ===================================================== */

    if (startDate && endDate) {
        where.performance_date = {
            [Op.between]: [
                startDate,
                endDate,
            ],
        };
    } else if (startDate) {
        where.performance_date = {
            [Op.gte]: startDate,
        };
    } else if (endDate) {
        where.performance_date = {
            [Op.lte]: endDate,
        };
    }

    /* =====================================================
       ALLOWED PERFORMANCE SERVICES
    ===================================================== */

    const performanceServiceWhere = {
        service_name: {
            [Op.in]: [
                "META_ADS",
                "GOOGLE_ADS",
            ],
        },
    };

    /* =====================================================
       FETCH MONTHLY PERFORMANCE
    ===================================================== */

    const performance =
        await client_performance_daily.findOne({
            where,

            attributes: [
                [
                    fn(
                        "COALESCE",
                        fn(
                            "SUM",
                            col("daily_spend")
                        ),
                        0
                    ),
                    "totalSpend",
                ],

                [
                    fn(
                        "COALESCE",
                        fn(
                            "SUM",
                            col("impressions")
                        ),
                        0
                    ),
                    "totalImpressions",
                ],

                [
                    fn(
                        "COALESCE",
                        fn(
                            "SUM",
                            col("clicks")
                        ),
                        0
                    ),
                    "totalClicks",
                ],

                [
                    fn(
                        "COALESCE",
                        fn(
                            "SUM",
                            col("leads")
                        ),
                        0
                    ),
                    "totalLeads",
                ],
            ],

            include: [
                {
                    model: client_service,
                    as: "clientService",
                    required: true,

                    where: performanceServiceWhere,

                    attributes: [],
                },
            ],

            raw: true,
        });

    /* =====================================================
       NORMALIZE PERFORMANCE
    ===================================================== */

    const totalSpend = Number(
        performance?.totalSpend || 0
    );

    const totalImpressions = Number(
        performance?.totalImpressions || 0
    );

    const totalClicks = Number(
        performance?.totalClicks || 0
    );

    const totalLeads = Number(
        performance?.totalLeads || 0
    );

    const conversionRate =
        totalClicks > 0
            ? Number(
                  (
                      (totalLeads / totalClicks) *
                      100
                  ).toFixed(2)
              )
            : 0;

    /* =====================================================
       RETURN
    ===================================================== */

    return {
        totalSpend,
        totalImpressions,
        totalClicks,
        totalLeads,
        conversionRate,
    };
};

/* =========================================================
   EMPLOYEE MONTHLY PERFORMANCE
========================================================= */

/* =========================================================
   GET EMPLOYEE MONTHLY PERFORMANCE
========================================================= */

const getEmployeeMonthlyPerformance = async (
    employeeId,
    {
        startDate,
        endDate,
    } = {}
) => {
    /* =====================================================
       TASK FILTER
    ===================================================== */

    const taskWhere = {
        status: "COMPLETED",
        completed_at: {},
    };

    if (startDate && endDate) {
        taskWhere.completed_at = {
            [Op.between]: [
                startDate,
                endDate,
            ],
        };
    } else if (startDate) {
        taskWhere.completed_at = {
            [Op.gte]: startDate,
        };
    } else if (endDate) {
        taskWhere.completed_at = {
            [Op.lte]: endDate,
        };
    } else {
        delete taskWhere.completed_at;
    }

    /* =====================================================
       COUNT EMPLOYEE COMPLETED TASKS

       task_assignment.employee_id identifies the employee.
       task.completed_at identifies the completion month.

       DISTINCT prevents duplicate task counting.
    ===================================================== */

    const result =
        await task_assignment.findOne({
            where: {
                employee_id: employeeId,
            },

            attributes: [
                [
                    fn(
                        "COUNT",
                        fn(
                            "DISTINCT",
                            col("task.id")
                        )
                    ),
                    "completedTasks",
                ],
            ],

            include: [
                {
                    model: require("../../database/models").task,
                    as: "task",
                    required: true,

                    where: taskWhere,

                    attributes: [],
                },
            ],

            raw: true,
        });

    /* =====================================================
       RETURN
    ===================================================== */

    return {
        completedTasks: Number(
            result?.completedTasks || 0
        ),
    };
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getWelcomeHistory,
    createWelcomeHistory,

    getClientMonthlyPerformance,

    getEmployeeMonthlyPerformance,
};
