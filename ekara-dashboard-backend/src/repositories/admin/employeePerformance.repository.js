
"use strict";

const { Op, fn, col } = require("sequelize");

const {
    client,
    client_service,
    client_performance_daily,
    payment,
    employee,
    employee_task,
} = require("../../database/models");

/* =========================================================
   DASHBOARD
========================================================= */

const getDashboardData = async ({
    days = 7,
} = {}) => {

    days = Math.min(
        Math.max(Number(days) || 7, 1),
        365
    );

    const endDate = new Date();
    const startDate = new Date();

    startDate.setDate(
        startDate.getDate() - (days - 1)
    );

    const formatDate = (date) => {
        return date.toISOString().split("T")[0];
    };

    const startDateString = formatDate(startDate);
    const endDateString = formatDate(endDate);

    const performanceWhere = {
        performance_date: {
            [Op.between]: [
                startDateString,
                endDateString,
            ],
        },
    };

    const [
        activeClients,
        totalEmployees,
        performanceSummary,
        paidServiceFees,
        duePayment,
    ] = await Promise.all([
        client.count({
            where: {
                status: "ACTIVE",
            },
        }),

        employee.count({
            where: {
                status: "ACTIVE",
            },
        }),

        client_performance_daily.findOne({
            where: performanceWhere,

            attributes: [
                [
                    fn(
                        "COALESCE",
                        fn("SUM", col("daily_spend")),
                        0
                    ),
                    "totalAdSpend",
                ],
                [
                    fn(
                        "COALESCE",
                        fn("SUM", col("impressions")),
                        0
                    ),
                    "totalImpressions",
                ],
                [
                    fn(
                        "COALESCE",
                        fn("SUM", col("clicks")),
                        0
                    ),
                    "totalClicks",
                ],
                [
                    fn(
                        "COALESCE",
                        fn("SUM", col("leads")),
                        0
                    ),
                    "totalLeads",
                ],
            ],

            raw: true,
        }),

        payment.sum("amount", {
            where: {
                status: "paid",
            },
        }),

        payment.sum("amount", {
            where: {
                status: {
                    [Op.in]: [
                        "due",
                        "overdue",
                    ],
                },
            },
        }),
    ]);

    const dailyLeads =
        await client_performance_daily.findAll({
            where: performanceWhere,

            attributes: [
                "performance_date",

                [
                    fn(
                        "COALESCE",
                        fn("SUM", col("leads")),
                        0
                    ),
                    "leads",
                ],
            ],

            group: ["performance_date"],

            order: [
                ["performance_date", "ASC"],
            ],

            raw: true,
        });

    const dailyAdSpend =
        await client_performance_daily.findAll({
            where: performanceWhere,

            attributes: [
                "performance_date",

                [
                    fn(
                        "COALESCE",
                        fn("SUM", col("daily_spend")),
                        0
                    ),
                    "adSpend",
                ],
            ],

            group: ["performance_date"],

            order: [
                ["performance_date", "ASC"],
            ],

            raw: true,
        });

    const clients =
        await client.findAll({
            where: {
                status: "ACTIVE",
            },

            attributes: [
                "id",
                "uuid",
                "name",
                "email",
                "profile_photo",
                "monthly_service_fee",
            ],

            include: [
                {
                    model: client_service,
                    as: "clientServices",
                    required: false,

                    attributes: [
                        "id",
                        "uuid",
                        "service_name",
                        "monthly_budget",
                    ],
                },
            ],

            order: [
                ["createdAt", "DESC"],
                ["id", "DESC"],
            ],
        });

    const clientPerformance =
        await client_performance_daily.findAll({
            where: performanceWhere,

            attributes: [
                "client_id",

                [
                    fn(
                        "COALESCE",
                        fn("SUM", col("daily_spend")),
                        0
                    ),
                    "totalAdSpend",
                ],

                [
                    fn(
                        "COALESCE",
                        fn("SUM", col("leads")),
                        0
                    ),
                    "totalLeads",
                ],

                [
                    fn(
                        "COALESCE",
                        fn("SUM", col("clicks")),
                        0
                    ),
                    "totalClicks",
                ],

                [
                    fn(
                        "COALESCE",
                        fn("SUM", col("impressions")),
                        0
                    ),
                    "totalImpressions",
                ],
            ],

            group: ["client_id"],

            order: [
                ["client_id", "ASC"],
            ],

            raw: true,
        });

    const clientDuePayments =
        await payment.findAll({
            where: {
                status: {
                    [Op.in]: [
                        "due",
                        "overdue",
                    ],
                },
            },

            attributes: [
                "client_id",

                [
                    fn(
                        "COALESCE",
                        fn("SUM", col("amount")),
                        0
                    ),
                    "totalDuePayment",
                ],
            ],

            include: [
                {
                    model: client,
                    as: "client",
                    required: true,

                    where: {
                        status: "ACTIVE",
                    },

                    attributes: [],
                },
            ],

            group: ["client_id"],

            raw: true,
        });

    const duePaymentMap = new Map();

    clientDuePayments.forEach((item) => {
        const clientId = Number(item.client_id);

        if (clientId > 0) {
            duePaymentMap.set(
                clientId,
                Number(item.totalDuePayment || 0)
            );
        }
    });

    const clientMap = new Map(
        clients.map((clientData) => [
            Number(clientData.id),
            clientData,
        ])
    );

    const formattedClientPerformance =
        clientPerformance.map((item) => {
            const clientId = Number(item.client_id);

            const clientData = clientMap.get(clientId);

            const totalAdSpend =
                Number(item.totalAdSpend || 0);

            const totalLeads =
                Number(item.totalLeads || 0);

            const totalClicks =
                Number(item.totalClicks || 0);

            const totalImpressions =
                Number(item.totalImpressions || 0);

            const conversionRate =
                totalClicks > 0
                    ? Number(
                        (
                            (totalLeads / totalClicks) *
                            100
                        ).toFixed(2)
                    )
                    : 0;

            return {
                clientId,

                client: clientData
                    ? {
                        id: clientData.id,
                        uuid: clientData.uuid,
                        name: clientData.name,
                        email: clientData.email,
                    }
                    : null,

                totalAdSpend,
                totalLeads,
                totalClicks,
                totalImpressions,
                conversionRate,

                totalDuePayment:
                    duePaymentMap.get(clientId) || 0,
            };
        });

    const performanceClientIds = new Set(
        formattedClientPerformance.map(
            (item) => Number(item.clientId)
        )
    );

    clients.forEach((clientData) => {
        if (
            !performanceClientIds.has(
                Number(clientData.id)
            )
        ) {
            formattedClientPerformance.push({
                clientId: clientData.id,

                client: {
                    id: clientData.id,
                    uuid: clientData.uuid,
                    name: clientData.name,
                    email: clientData.email,
                },

                totalAdSpend: 0,
                totalLeads: 0,
                totalClicks: 0,
                totalImpressions: 0,
                conversionRate: 0,

                totalDuePayment:
                    duePaymentMap.get(
                        Number(clientData.id)
                    ) || 0,
            });
        }
    });

    const summary = {
        totalServiceFees:
            Number(paidServiceFees || 0),

        activeClients:
            Number(activeClients || 0),

        totalImpressions:
            Number(
                performanceSummary?.totalImpressions || 0
            ),

        totalAdSpend:
            Number(
                performanceSummary?.totalAdSpend || 0
            ),

        totalDuePayment:
            Number(duePayment || 0),

        totalEmployees:
            Number(totalEmployees || 0),

        totalLeads:
            Number(
                performanceSummary?.totalLeads || 0
            ),

        totalClicks:
            Number(
                performanceSummary?.totalClicks || 0
            ),
    };

    return {
        days,

        startDate: startDateString,
        endDate: endDateString,

        stats: summary,

        dailyPerformance: {
            dailyLeads,
            dailyAdSpend,
        },

        clients,

        clientPerformance:
            formattedClientPerformance,
    };
};


/* =========================================================
   EMPLOYEE PERFORMANCE - DATE HELPERS
========================================================= */

const getMonthDateRange = ({
    month,
    year,
}) => {

    const startDate =
        `${year}-${String(month).padStart(2, "0")}-01`;

    const nextMonthDate =
        new Date(
            Date.UTC(
                Number(year),
                Number(month),
                1
            )
        );

    const endDate =
        `${nextMonthDate.getUTCFullYear()}-${String(
            nextMonthDate.getUTCMonth() + 1
        ).padStart(2, "0")}-01`;

    return {
        startDate,
        endDate,
    };
};


/* =========================================================
   EMPLOYEE PERFORMANCE - TASK AGGREGATION
========================================================= */

/**
 * Fetch task performance aggregation.
 *
 * Monthly workload is based on createdAt.
 * Completion is based on current task status.
 * Overdue is calculated dynamically.
 */

const getEmployeeTaskPerformance = async ({
    employeeId = null,
    startDate,
    endDate,
}) => {

    const where = {
        createdAt: {
            [Op.gte]: new Date(`${startDate}T00:00:00.000Z`),
            [Op.lt]: new Date(`${endDate}T00:00:00.000Z`),
        },
    };

    if (employeeId) {
        where.employee_id = employeeId;
    }

    const tasks =
        await employee_task.findAll({
            where,

            attributes: [
                "id",
                "employee_id",
                "status",
                "priority",
                "due_date",
                "completed_at",
                "createdAt",
            ],

            raw: true,
        });

    return tasks;
};


/* =========================================================
   EMPLOYEE PERFORMANCE - SINGLE EMPLOYEE
========================================================= */

/**
 * Get one employee's monthly task records.
 */

const getEmployeeMonthlyPerformance = async ({
    employeeId,
    month,
    year,
}) => {

    const {
        startDate,
        endDate,
    } = getMonthDateRange({
        month,
        year,
    });

    return await getEmployeeTaskPerformance({
        employeeId,
        startDate,
        endDate,
    });
};


/* =========================================================
   EMPLOYEE PERFORMANCE - ALL EMPLOYEES
========================================================= */

/**
 * Get all employees' monthly task records.
 */


const getAllEmployeesMonthlyPerformance = async ({
    month,
    year,
}) => {

    const {
        startDate,
        endDate,
    } = getMonthDateRange({
        month,
        year,
    });

    // Fetch monthly task records
    const tasks = await getEmployeeTaskPerformance({
        startDate,
        endDate,
    });

    // Get unique employee IDs from task records
    const employeeIds = [
        ...new Set(
            tasks.map((task) => Number(task.employee_id))
        ),
    ];

    if (employeeIds.length === 0) {
        return [];
    }

    // Fetch employee details
    const employees = await employee.findAll({
        where: {
            id: {
                [Op.in]: employeeIds,
            },
        },

        attributes: [
            "id",
            "first_name",
            "last_name",
            "email",
            "employee_code",
            "profile_image",
        ],

        raw: true,
    });

    // Create employee lookup map
    const employeeMap = new Map(
        employees.map((item) => [
            Number(item.id),
            item,
        ])
    );

    // Attach employee details to each task
    return tasks.map((task) => {
        const employeeData = employeeMap.get(
            Number(task.employee_id)
        );

        return {
            ...task,

            employee: employeeData
                ? {
                    id: employeeData.id,
                    firstName: employeeData.first_name,
                    lastName: employeeData.last_name,
                    fullName: `${employeeData.first_name} ${employeeData.last_name}`,
                    email: employeeData.email,
                    employeeCode: employeeData.employee_code,
                    profileImage: employeeData.profile_image,
                }
                : null,
        };
    });
};



/* =========================================================
   EMPLOYEE PERFORMANCE - MONTHLY HISTORY
========================================================= */

/**
 * Get employee task records for an entire year.
 */

const getEmployeeMonthlyHistory = async ({
    employeeId,
    year,
}) => {

    const startDate = `${year}-01-01`;

    const endDate = `${Number(year) + 1}-01-01`;

    return await getEmployeeTaskPerformance({
        employeeId,
        startDate,
        endDate,
    });
};


/* =========================================================
   EMPLOYEE PERFORMANCE - COMPARISON
========================================================= */

/**
 * Get current and previous month task records.
 */

const getEmployeePerformanceComparison = async ({
    employeeId,
    month,
    year,
}) => {

    const currentMonthStart =
        new Date(
            Date.UTC(
                Number(year),
                Number(month) - 1,
                1
            )
        );

    const previousMonthStart =
        new Date(
            Date.UTC(
                Number(year),
                Number(month) - 2,
                1
            )
        );

    const nextMonthStart =
        new Date(
            Date.UTC(
                Number(year),
                Number(month),
                1
            )
        );

    const formatDate = (date) =>
        date.toISOString().split("T")[0];

    const [
        currentMonthTasks,
        previousMonthTasks,
    ] = await Promise.all([

        getEmployeeTaskPerformance({
            employeeId,
            startDate: formatDate(currentMonthStart),
            endDate: formatDate(nextMonthStart),
        }),

        getEmployeeTaskPerformance({
            employeeId,
            startDate: formatDate(previousMonthStart),
            endDate: formatDate(currentMonthStart),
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

    getDashboardData,

    getEmployeeMonthlyPerformance,

    getAllEmployeesMonthlyPerformance,

    getEmployeeMonthlyHistory,

    getEmployeePerformanceComparison,

};
