"use strict";

const { Op } = require("sequelize");

const {
    client_shoot_schedule,
    employee,
} = require("../../database/models");

/* ========================= Common Attributes ========================= */

const shootAttributes = [
    "id",
    "uuid",
    "client_id",
    "employee_id",
    "start_date",
    "end_date",
    "start_time",
    "end_time",
    "notes",
    "status",
    "cancellation_reason",
    "cancelled_at",
    "confirmed_at",
    "completed_at",
    "createdAt",
    "updatedAt",
];

/* ========================= Common Include ========================= */

const employeeInclude = {
    model: employee,
    as: "employee",
    required: false,
    attributes: [
        "id",
        "uuid",
        "first_name",
        "last_name",
    ],
};

/* ========================= Build Date Filter ========================= */

const buildDateFilter = (where, start_date, end_date) => {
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

/* ========================= Client Shoot Schedule List ========================= */

const getClientShootSchedules = async ({
    client_id,
    start_date,
    end_date,
    status,
    search,
    page = 1,
    limit = 100,
} = {}) => {
    if (!client_id) {
        throw new Error("Client ID is required.");
    }

    const currentPage = Math.max(
        1,
        Math.floor(Number(page) || 1)
    );

    const pageSize = Math.min(
        100,
        Math.max(1, Math.floor(Number(limit) || 100))
    );

    const offset = (currentPage - 1) * pageSize;

    const where = {
        client_id,
    };

    // Status filter
    if (status) {
        where.status = status;
    }

    // Date range filter
    buildDateFilter(where, start_date, end_date);

    // Search filter
    if (search && search.trim()) {
        where.notes = {
            [Op.like]: `%${search.trim()}%`,
        };
    }

    const { count, rows } =
        await client_shoot_schedule.findAndCountAll({
            where,

            attributes: shootAttributes,

            include: [
                employeeInclude,
            ],

            distinct: true,

            limit: pageSize,

            offset,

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

/* ========================= Client Shoot Schedule Details ========================= */

const getClientShootScheduleDetails = async (
    uuid,
    client_id
) => {
    if (!client_id) {
        throw new Error("Client ID is required.");
    }

    return await client_shoot_schedule.findOne({
        where: {
            uuid,
            client_id,
        },

        attributes: shootAttributes,

        include: [
            employeeInclude,
        ],
    });
};

/* ========================= Find By ID ========================= */

const findById = async (id, client_id) => {
    if (!client_id) {
        throw new Error("Client ID is required.");
    }

    return await client_shoot_schedule.findOne({
        where: {
            id,
            client_id,
        },

        attributes: shootAttributes,

        include: [
            employeeInclude,
        ],
    });
};

/* ========================= Find By UUID ========================= */

const findByUuid = async (uuid, client_id) => {
    return await getClientShootScheduleDetails(
        uuid,
        client_id
    );
};

/* ========================= Upcoming Shoot Schedules ========================= */

const getUpcomingClientShootSchedules = async (
    client_id,
    currentDate
) => {
    if (!client_id) {
        throw new Error("Client ID is required.");
    }

    return await client_shoot_schedule.findAll({
        where: {
            client_id,

            end_date: {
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

        attributes: shootAttributes,

        include: [
            employeeInclude,
        ],

        order: [
            ["start_date", "ASC"],
            ["start_time", "ASC"],
            ["id", "ASC"],
        ],
    });
};

/* ========================= Overdue Shoot Schedules ========================= */

const getOverdueClientShootSchedules = async (
    client_id,
    currentDate
) => {
    if (!client_id) {
        throw new Error("Client ID is required.");
    }

    return await client_shoot_schedule.findAll({
        where: {
            client_id,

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

        attributes: shootAttributes,

        include: [
            employeeInclude,
        ],

        order: [
            ["end_date", "ASC"],
            ["id", "ASC"],
        ],
    });
};

/* ========================= Shoot Schedule Statistics ========================= */

const getClientShootScheduleStats = async ({
    client_id,
    start_date,
    end_date,
} = {}) => {
    if (!client_id) {
        throw new Error("Client ID is required.");
    }

    const where = {
        client_id,
    };

    buildDateFilter(where, start_date, end_date);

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

/* ========================= Approve Shoot Schedule ========================= */

const approveClientShootSchedule = async (
    uuid,
    client_id
) => {
    if (!client_id) {
        throw new Error("Client ID is required.");
    }

    const [affectedCount] =
        await client_shoot_schedule.update(
            {
                status: "confirmed",
                confirmed_at: new Date(),
            },
            {
                where: {
                    uuid,
                    client_id,
                    status: "pending",
                },
            }
        );

    return affectedCount;
};

/* ========================= Export ========================= */

module.exports = {
    // List
    getClientShootSchedules,

    // Details
    getClientShootScheduleDetails,

    // Find
    findById,
    findByUuid,

    // Approval
    approveClientShootSchedule,

    // Upcoming and Overdue
    getUpcomingClientShootSchedules,
    getOverdueClientShootSchedules,

    // Statistics
    getClientShootScheduleStats,
};