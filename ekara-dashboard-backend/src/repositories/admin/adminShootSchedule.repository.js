"use strict";

const { Op } = require("sequelize");

const {
    client_shoot_schedule,
    client,
    employee,
    user,
} = require("../../database/models");

/* ========================= Client Shoot Schedule ========================= */

// Create shoot schedule
const createClientShootSchedule = async (
    payload,
    transaction
) => {
    return await client_shoot_schedule.create(payload, {
        transaction,
    });
};

// Find shoot schedule by ID
const findById = async (id, options = {}) => {
    return await client_shoot_schedule.findByPk(id, {
        ...options,
    });
};

// Find shoot schedule by UUID
const findByUuid = async (uuid, options = {}) => {
    return await client_shoot_schedule.findOne({
        where: { uuid },
        ...options,
    });
};

// Update shoot schedule
const updateClientShootSchedule = async (
    clientShootSchedule,
    payload,
    transaction
) => {
    return await clientShootSchedule.update(payload, {
        transaction,
    });
};

// Permanently delete shoot schedule
const deleteClientShootSchedule = async (
    clientShootSchedule,
    transaction
) => {
    return await clientShootSchedule.destroy({
        transaction,
    });
};

/* ========================= Shoot Schedule List ========================= */

/* ========================= Shoot Schedule List ========================= */

const getClientShootSchedules = async ({
    client_id,
    employee_id,
    start_date,
    end_date,
    status,
    search,
    page = 1,
    limit = 100,
} = {}) => {
    const where = {};

    const currentPage = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(
        100,
        Math.max(1, Number(limit) || 100)
    );

    const offset = (currentPage - 1) * pageSize;

    // Client filter
    if (client_id) {
        where.client_id = client_id;
    }

    // Team member filter
    if (employee_id) {
        where.employee_id = employee_id;
    }

    // Status filter
    if (status) {
        where.status = status;
    }

    // Date range filter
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

    // Search filter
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

            include: [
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

/* ========================= Shoot Schedule Details ========================= */

const getClientShootScheduleDetails = async (
    id,
    transaction
) => {
    return await client_shoot_schedule.findByPk(id, {
        include: [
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
        ],

        transaction,
    });
};

/* ========================= Confirm Shoot ========================= */

// Confirm shoot schedule
const confirmClientShootSchedule = async (
    clientShootSchedule,
    updatedBy,
    transaction
) => {
    return await clientShootSchedule.update(
        {
            status: "confirmed",
            confirmed_at: new Date(),
            updated_by: updatedBy,
        },
        {
            transaction,
        }
    );
};

/* ========================= Delay Shoot ========================= */

// Mark shoot schedule as delayed
const delayClientShootSchedule = async (
    clientShootSchedule,
    updatedBy,
    transaction
) => {
    return await clientShootSchedule.update(
        {
            status: "delayed",
            updated_by: updatedBy,
        },
        {
            transaction,
        }
    );
};

/* ========================= Complete Shoot ========================= */

// Mark shoot schedule as completed
const completeClientShootSchedule = async (
    clientShootSchedule,
    updatedBy,
    transaction
) => {
    return await clientShootSchedule.update(
        {
            status: "completed",
            completed_at: new Date(),
            updated_by: updatedBy,
        },
        {
            transaction,
        }
    );
};

/* ========================= Cancel Shoot ========================= */

// Cancel shoot schedule with reason
const cancelClientShootSchedule = async (
    clientShootSchedule,
    cancellationReason,
    updatedBy,
    transaction
) => {
    return await clientShootSchedule.update(
        {
            status: "cancelled",
            cancellation_reason: cancellationReason,
            cancelled_at: new Date(),
            updated_by: updatedBy,
        },
        {
            transaction,
        }
    );
};

/* ========================= Upcoming Shoots ========================= */

// Get upcoming shoot schedules
const getUpcomingClientShootSchedules = async (
    currentDate
) => {
    return await client_shoot_schedule.findAll({
        where: {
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

        include: [
            {
                model: client,
                as: "client",
                required: true,
                attributes: [
                    "id",
                    "uuid",
                    "name",
                    "email",
                ],
            },
            {
                model: employee,
                as: "employee",
                required: true,
            },
        ],

        order: [
            ["start_date", "ASC"],
            ["start_time", "ASC"],
            ["id", "ASC"],
        ],
    });
};

/* ========================= Overdue Shoots ========================= */

// Get shoots whose end date has passed
const getOverdueClientShootSchedules = async (
    currentDate
) => {
    return await client_shoot_schedule.findAll({
        where: {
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

        include: [
            {
                model: client,
                as: "client",
                required: true,
                attributes: [
                    "id",
                    "uuid",
                    "name",
                    "email",
                ],
            },
            {
                model: employee,
                as: "employee",
                required: true,
            },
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
    employee_id,
    start_date,
    end_date,
} = {}) => {
    const where = {};

    if (client_id) {
        where.client_id = client_id;
    }

    if (employee_id) {
        where.employee_id = employee_id;
    }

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

/* ========================= Employee Schedule Conflict ========================= */

// Check whether employee already has an overlapping shoot
const findEmployeeScheduleConflict = async ({
    employee_id,
    start_date,
    end_date,
    exclude_id,
    transaction,
}) => {
    const where = {
        employee_id,

        start_date: {
            [Op.lte]: end_date,
        },

        end_date: {
            [Op.gte]: start_date,
        },

        status: {
            [Op.in]: [
                "pending",
                "confirmed",
                "delayed",
            ],
        },
    };

    if (exclude_id) {
        where.id = {
            [Op.ne]: exclude_id,
        };
    }

    return await client_shoot_schedule.findOne({
        where,
        transaction,
    });
};

/* ========================= Export ========================= */

module.exports = {
    // CRUD
    createClientShootSchedule,
    findById,
    findByUuid,
    updateClientShootSchedule,
    deleteClientShootSchedule,

    // List and Details
    getClientShootSchedules,
    getClientShootScheduleDetails,

    // Status Workflow
    confirmClientShootSchedule,
    delayClientShootSchedule,
    completeClientShootSchedule,
    cancelClientShootSchedule,

    // Upcoming and Overdue
    getUpcomingClientShootSchedules,
    getOverdueClientShootSchedules,

    // Statistics
    getClientShootScheduleStats,

    // Employee Conflict
    findEmployeeScheduleConflict,
};