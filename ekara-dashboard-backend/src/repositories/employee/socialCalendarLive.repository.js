
"use strict";

const { Op } = require("sequelize");

const {
    social_calendar_live,
    employee,
    user,
} = require("../../database/models");

/* =========================================================
   CREATE EMPLOYEE SOCIAL CALENDAR LIVE
========================================================= */

/**
 * Create a new Live record for the authenticated employee.
 */
const createEmployeeSocialCalendarLive = async (
    payload,
    transaction
) => {
    return await social_calendar_live.create(
        payload,
        {
            transaction,
        }
    );
};

/* =========================================================
   GET EMPLOYEE SOCIAL CALENDAR LIVES
========================================================= */

/**
 * Get Live records assigned to the authenticated employee.
 *
 * Employee can only access records matching employee_id.
 */
const getEmployeeSocialCalendarLives = async ({
    employee_id,
    start_date,
    end_date,
    platform,
    status,
}) => {
    const where = {
        employee_id,
    };

    /* ========================= Date Filter ========================= */

    if (start_date && end_date) {
        where.post_date = {
            [Op.between]: [start_date, end_date],
        };
    } else if (start_date) {
        where.post_date = {
            [Op.gte]: start_date,
        };
    } else if (end_date) {
        where.post_date = {
            [Op.lte]: end_date,
        };
    }

    /* ========================= Other Filters ========================= */

    if (platform) {
        where.platform = platform;
    }

    if (status) {
        where.status = status;
    }

    return await social_calendar_live.findAll({
        where,

        attributes: [
            "id",
            "uuid",
            "employee_id",
            "post_date",
            "platform",
            "notes",
            "status",
            "created_by",
            "updated_by",
            "createdAt",
            "updatedAt",
        ],

        order: [
            ["post_date", "ASC"],
            ["id", "ASC"],
        ],
    });
};

/* =========================================================
   GET EMPLOYEE SOCIAL CALENDAR LIVE DETAILS
========================================================= */

/**
 * Find a specific Live record by UUID.
 *
 * Ownership is enforced using employee_id.
 */
const getEmployeeSocialCalendarLiveByUuid = async ({
    employee_id,
    uuid,
}) => {
    return await social_calendar_live.findOne({
        where: {
            uuid,
            employee_id,
        },

        attributes: [
            "id",
            "uuid",
            "employee_id",
            "post_date",
            "platform",
            "notes",
            "status",
            "created_by",
            "updated_by",
            "createdAt",
            "updatedAt",
        ],

        include: [
            {
                model: employee,
                as: "employee",
                attributes: [
                    "id",
                    "first_name",
                    "last_name",
                ],
                required: true,
            },
            {
                model: user,
                as: "createdBy",
                attributes: [
                    "id",
                    "first_name",
                    "last_name",
                    "email",
                ],
                required: false,
            },
            {
                model: user,
                as: "updatedBy",
                attributes: [
                    "id",
                    "first_name",
                    "last_name",
                    "email",
                ],
                required: false,
            },
        ],
    });
};

/* =========================================================
   UPDATE EMPLOYEE SOCIAL CALENDAR LIVE
========================================================= */

/**
 * Update an existing Live record.
 *
 * Employee can edit only their own record.
 */
const updateEmployeeSocialCalendarLive = async (
    live,
    payload,
    transaction
) => {
    return await live.update(
        payload,
        {
            transaction,
        }
    );
};

/* =========================================================
   FIND EMPLOYEE SOCIAL CALENDAR LIVE FOR EDIT
========================================================= */

/**
 * Find a record using both UUID and employee_id.
 *
 * This prevents employees from editing another employee's record.
 */
const findEmployeeSocialCalendarLiveByUuid = async ({
    employee_id,
    uuid,
    transaction,
}) => {
    return await social_calendar_live.findOne({
        where: {
            uuid,
            employee_id,
        },

        transaction,
    });
};

/* =========================================================
   UPDATE EMPLOYEE SOCIAL CALENDAR LIVE STATUS
========================================================= */

/**
 * Employee can update only their own Live record.
 *
 * Status transitions:
 * planned -> live
 * live    -> completed
 *
 * The current status is checked atomically to prevent
 * concurrent or invalid status changes.
 */
const updateEmployeeSocialCalendarLiveStatus = async ({
    employee_id,
    uuid,
    status,
    updated_by,
}) => {
    /* ========================= Find Record ========================= */

    const live = await social_calendar_live.findOne({
        where: {
            uuid,
            employee_id,
        },

        attributes: [
            "id",
            "uuid",
            "employee_id",
            "status",
            "created_by",
        ],
    });

    if (!live) {
        return {
            outcome: "NOT_FOUND",
        };
    }

    /* ========================= Validate Transition ========================= */

    const allowedTransitions = {
        planned: ["live"],
        live: ["completed"],
    };

    const allowedStatuses =
        allowedTransitions[live.status] || [];

    if (!allowedStatuses.includes(status)) {
        return {
            outcome: "INVALID_STATUS",
            currentStatus: live.status,
        };
    }

    /* ========================= Atomic Status Update ========================= */

    const [updatedRows] =
        await social_calendar_live.update(
            {
                status,
                updated_by,
            },
            {
                where: {
                    id: live.id,
                    employee_id,
                    status: live.status,
                },
            }
        );

    if (!updatedRows) {
        const latestLive =
            await social_calendar_live.findOne({
                where: {
                    id: live.id,
                    employee_id,
                },

                attributes: ["status"],
            });

        return {
            outcome: "INVALID_STATUS",
            currentStatus:
                latestLive?.status || live.status,
        };
    }

    /* ========================= Fetch Updated Record ========================= */

    const updatedLive =
        await getEmployeeSocialCalendarLiveByUuid({
            employee_id,
            uuid,
        });

    return {
        outcome: "UPDATED",
        live: updatedLive,
    };
};

/* =========================================================
   EXPORT
========================================================= */

module.exports = {
    // Create
    createEmployeeSocialCalendarLive,

    // List
    getEmployeeSocialCalendarLives,

    // Details
    getEmployeeSocialCalendarLiveByUuid,

    // Edit
    findEmployeeSocialCalendarLiveByUuid,
    updateEmployeeSocialCalendarLive,

    // Status
    updateEmployeeSocialCalendarLiveStatus,
};
