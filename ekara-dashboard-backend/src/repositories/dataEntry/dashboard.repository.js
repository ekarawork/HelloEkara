"use strict";

const { Op } = require("sequelize");

const {
    client,
    client_service,
    client_performance_daily,
    user,
} = require("../../database/models");

/* ========================= Dashboard Profile ========================= */

// Get Data Entry employee profile
const getDashboardEmployee = async (userId) => {
    return await user.findOne({
        where: {
            id: userId,
            role: "DATA_ENTRY",
        },
        attributes: [
            "id",
            "uuid",
            "first_name",
            "last_name",
            "email",
            "role",
            "status",
        ],
    });
};

/* ========================= Dashboard Statistics ========================= */

// Get total clients handled by employee
const getTotalClients = async (userId) => {
    return await client_performance_daily.count({
        where: {
            created_by: userId,
        },
        distinct: true,
        col: "client_id",
    });
};

// Get today's performance entries
const getTodayEntries = async (
    userId,
    todayStart,
    todayEnd
) => {
    return await client_performance_daily.count({
        where: {
            created_by: userId,
            performance_date: {
                [Op.between]: [
                    todayStart,
                    todayEnd,
                ],
            },
        },
    });
};

// Get current month's performance entries
const getMonthlyEntries = async (
    userId,
    monthStart,
    monthEnd
) => {
    return await client_performance_daily.count({
        where: {
            created_by: userId,
            performance_date: {
                [Op.between]: [
                    monthStart,
                    monthEnd,
                ],
            },
        },
    });
};

// Get total performance entries created by employee
const getTotalEntries = async (userId) => {
    return await client_performance_daily.count({
        where: {
            created_by: userId,
        },
    });
};

/* ========================= Recent Entries ========================= */

// Get recent performance entries
const getRecentEntries = async (
    userId,
    limit = 5
) => {
    return await client_performance_daily.findAll({
        where: {
            created_by: userId,
        },

        attributes: [
            "id",
            "uuid",
            "client_id",
            "client_service_id",
            "performance_date",
            "daily_spend",
            "impressions",
            "clicks",
            "leads",
            "createdAt",
        ],

        include: [
            {
                model: client,
                as: "client",
                required: false,
                attributes: [
                    "id",
                    "uuid",
                    "name",
                    "profile_photo",
                ],
            },
            {
                model: client_service,
                as: "clientService",
                required: false,
                attributes: [
                    "id",
                    "uuid",
                    "service_name",
                ],
            },
        ],

        limit: Number(limit),

        order: [
            ["performance_date", "DESC"],
            ["id", "DESC"],
        ],
    });
};

/* ========================= Exports ========================= */

module.exports = {
    // Employee
    getDashboardEmployee,

    // Statistics
    getTotalClients,
    getTodayEntries,
    getMonthlyEntries,
    getTotalEntries,

    // Recent Entries
    getRecentEntries,
};