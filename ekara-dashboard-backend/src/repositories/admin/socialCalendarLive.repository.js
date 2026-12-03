
"use strict";

const { Op } = require("sequelize");

const {
    social_calendar_live,
    employee,
    user,
} = require("../../database/models");

/* ========================= Social Calendar Live ========================= */

// Create social calendar live
const createSocialCalendarLive = async (
    payload,
    transaction
) => {
    return await social_calendar_live.create(payload, {
        transaction,
    });
};

// Find social calendar live by ID
const findById = async (id, options = {}) => {
    return await social_calendar_live.findByPk(id, {
        ...options,
    });
};

// Find social calendar live by UUID
const findByUuid = async (uuid, options = {}) => {
    return await social_calendar_live.findOne({
        where: { uuid },
        ...options,
    });
};

// Update social calendar live
const updateSocialCalendarLive = async (
    socialCalendarLive,
    payload,
    transaction
) => {
    return await socialCalendarLive.update(payload, {
        transaction,
    });
};

// Permanently delete social calendar live
const deleteSocialCalendarLive = async (
    socialCalendarLive,
    transaction
) => {
    return await socialCalendarLive.destroy({
        transaction,
    });
};

/* ========================= Social Calendar Live List ========================= */

const getSocialCalendarLives = async ({
    employee_id,
    start_date,
    end_date,
    platform,
    status,
}) => {
    const where = {};

    // Employee filter
    if (employee_id) {
        where.employee_id = employee_id;
    }

    // Date range filter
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

    // Platform filter
    if (platform) {
        where.platform = platform;
    }

    // Status filter
    if (status) {
        where.status = status;
    }

    return await social_calendar_live.findAll({
        where,

        include: [
            {
                model: employee,
                as: "employee",
                required: true,
            },
        ],

        order: [
            ["post_date", "ASC"],
            ["id", "ASC"],
        ],
    });
};

/* ========================= Social Calendar Live Details ========================= */

const getSocialCalendarLiveDetails = async (id) => {
    return await social_calendar_live.findByPk(id, {
        include: [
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
    });
};

/* ========================= Overdue Social Calendar Lives ========================= */

// Get planned lives whose scheduled date has passed
const getOverdueLives = async (
    currentDate = new Date()
) => {
    return await social_calendar_live.findAll({
        where: {
            status: "planned",

            post_date: {
                [Op.lt]: currentDate,
            },
        },

        order: [
            ["post_date", "ASC"],
            ["id", "ASC"],
        ],
    });
};

/* ========================= Update Overdue Lives ========================= */

// Mark planned lives as overdue when their scheduled date has passed
const markOverdueLives = async (
    currentDate = new Date()
) => {
    return await social_calendar_live.update(
        {
            status: "Overdue",
        },
        {
            where: {
                status: "planned",

                post_date: {
                    [Op.lt]: currentDate,
                },
            },
        }
    );
};

/* ========================= Mark Single Live Overdue ========================= */

// Atomically mark one planned live as overdue
const markLiveAsOverdue = async (
    liveId,
    currentDate = new Date(),
    transaction
) => {
    return await social_calendar_live.update(
        {
            status: "Overdue",
        },
        {
            where: {
                id: liveId,
                status: "planned",

                post_date: {
                    [Op.lt]: currentDate,
                },
            },
            transaction,
        }
    );
};

/* ========================= Export ========================= */

module.exports = {
    // Social Calendar Live
    createSocialCalendarLive,
    findById,
    findByUuid,
    updateSocialCalendarLive,
    deleteSocialCalendarLive,

    // Social Calendar Live List
    getSocialCalendarLives,

    // Social Calendar Live Details
    getSocialCalendarLiveDetails,

    // Overdue Lives
    getOverdueLives,
    markOverdueLives,
    markLiveAsOverdue,
};
