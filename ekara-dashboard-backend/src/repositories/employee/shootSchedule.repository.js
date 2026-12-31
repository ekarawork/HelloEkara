"use strict";

const { Op } = require("sequelize");

const {
    client_shoot_schedule,
    client,
    employee,
    user,
} = require("../../database/models");

/* ========================= Common Include ========================= */

const getShootScheduleInclude = () => [
    {
        model: client,
        as: "client",
        required: true,
        attributes: [
            "id",
            "uuid",
            "name",
            "email",
            "user_id",
        ],
    },
    {
        model: employee,
        as: "employee",
        required: true,
    },
    {
        model: user,
        as: "createdBy",
        required: false,
        attributes: [
            "id",
            "first_name",
            "last_name",
            "email",
        ],
    },
    {
        model: user,
        as: "updatedBy",
        required: false,
        attributes: [
            "id",
            "first_name",
            "last_name",
            "email",
        ],
    },
];

/* ========================= Employee Access ========================= */

const buildEmployeeWhere = (employee_id) => {
    if (!employee_id) {
        throw new Error("Employee ID is required");
    }

    return {
        employee_id,
    };
};

/* ========================= Date Range Filter ========================= */

const applyDateFilter = (
    where,
    start_date,
    end_date
) => {
    if (start_date && end_date) {
        where.start_date = {
            [Op.lte]: end_date,
        };

        where.end_date = {
            [Op.gte]: start_date,
        };
    } else if (start_date) {
        where.end_date = {
            [Op.gte]: start_date,
        };
    } else if (end_date) {
        where.start_date = {
            [Op.lte]: end_date,
        };
    }

    return where;
};

/* ========================= Find By ID ========================= */

const findById = async (
    id,
    employee_id,
    transaction
) => {
    return await client_shoot_schedule.findOne({
        where: {
            ...buildEmployeeWhere(employee_id),
            id,
        },

        include: getShootScheduleInclude(),

        transaction,
    });
};

/* ========================= Find By UUID ========================= */

const findByUuid = async (
    uuid,
    employee_id,
    transaction
) => {
    return await client_shoot_schedule.findOne({
        where: {
            ...buildEmployeeWhere(employee_id),
            uuid,
        },

        include: getShootScheduleInclude(),

        transaction,
    });
};

/* ========================= Shoot Schedule List ========================= */

const getEmployeeShootSchedules = async ({
    employee_id,
    client_id,
    start_date,
    end_date,
    status,
    search,
    page = 1,
    limit = 100,
} = {}) => {
    const where = buildEmployeeWhere(employee_id);

    const currentPage = Math.max(
        1,
        Number(page) || 1
    );

    const pageSize = Math.min(
        100,
        Math.max(1, Number(limit) || 100)
    );

    const offset = (currentPage - 1) * pageSize;

    /* ========================= Client Filter ========================= */

    if (client_id) {
        where.client_id = client_id;
    }

    /* ========================= Status Filter ========================= */

    if (status) {
        where.status = status;
    }

    /* ========================= Date Filter ========================= */

    applyDateFilter(
        where,
        start_date,
        end_date
    );

    /* ========================= Search Filter ========================= */

    if (search && search.trim()) {
        const searchTerm = `%${search.trim()}%`;

        where[Op.or] = [
            {
                notes: {
                    [Op.like]: searchTerm,
                },
            },
            {
                "$client.name$": {
                    [Op.like]: searchTerm,
                },
            },
        ];
    }

    const { count, rows } =
        await client_shoot_schedule.findAndCountAll({
            where,

            include: getShootScheduleInclude(),

            distinct: true,

            limit: pageSize,

            offset,

            subQuery: false,

            order: [
                ["start_date", "ASC"],
                ["start_time", "ASC"],
                ["id", "ASC"],
            ],
        });

    return {
        rows,
        count,
        total: count,
        page: currentPage,
        limit: pageSize,
        totalPages: Math.ceil(count / pageSize),
    };
};

/* ========================= Shoot Schedule Details ========================= */

const getEmployeeShootScheduleDetails = async (
    uuid,
    employee_id,
    transaction
) => {
    return await client_shoot_schedule.findOne({
        where: {
            ...buildEmployeeWhere(employee_id),
            uuid,
        },

        include: getShootScheduleInclude(),

        transaction,
    });
};

/* ========================= Upcoming Shoots ========================= */

const getUpcomingEmployeeShootSchedules = async (
    employee_id,
    currentDate
) => {
    return await client_shoot_schedule.findAll({
        where: {
            ...buildEmployeeWhere(employee_id),

            start_date: {
                [Op.gte]: currentDate,
            },

            status: {
                [Op.in]: [
                    "pending",
                    "confirmed",
                    "delayed",
                ],
            },
        },

        include: getShootScheduleInclude(),

        order: [
            ["start_date", "ASC"],
            ["start_time", "ASC"],
            ["id", "ASC"],
        ],
    });
};

/* ========================= Overdue Shoots ========================= */

const getOverdueEmployeeShootSchedules = async (
    employee_id,
    currentDate
) => {
    return await client_shoot_schedule.findAll({
        where: {
            ...buildEmployeeWhere(employee_id),

            end_date: {
                [Op.lt]: currentDate,
            },

            status: {
                [Op.in]: [
                    "pending",
                    "confirmed",
                    "delayed",
                ],
            },
        },

        include: getShootScheduleInclude(),

        order: [
            ["end_date", "ASC"],
            ["id", "ASC"],
        ],
    });
};

/* ========================= Shoot Schedule Statistics ========================= */

const getEmployeeShootScheduleStats = async ({
    employee_id,
    client_id,
    start_date,
    end_date,
} = {}) => {
    const where = buildEmployeeWhere(employee_id);

    /* ========================= Client Filter ========================= */

    if (client_id) {
        where.client_id = client_id;
    }

    /* ========================= Date Filter ========================= */

    applyDateFilter(
        where,
        start_date,
        end_date
    );

    const [
        total,
        pending,
        confirmed,
        delayed,
        completed,
        cancelled,
    ] = await Promise.all([
        client_shoot_schedule.count({
            where,
        }),

        client_shoot_schedule.count({
            where: {
                ...where,
                status: "pending",
            },
        }),

        client_shoot_schedule.count({
            where: {
                ...where,
                status: "confirmed",
            },
        }),

        client_shoot_schedule.count({
            where: {
                ...where,
                status: "delayed",
            },
        }),

        client_shoot_schedule.count({
            where: {
                ...where,
                status: "completed",
            },
        }),

        client_shoot_schedule.count({
            where: {
                ...where,
                status: "cancelled",
            },
        }),
    ]);

    return {
        total,
        pending,
        confirmed,
        delayed,
        completed,
        cancelled,
    };
};

/* ========================= Export ========================= */

module.exports = {
    // Find
    findById,
    findByUuid,

    // List and Details
    getEmployeeShootSchedules,
    getEmployeeShootScheduleDetails,

    // Upcoming and Overdue
    getUpcomingEmployeeShootSchedules,
    getOverdueEmployeeShootSchedules,

    // Statistics
    getEmployeeShootScheduleStats,
};