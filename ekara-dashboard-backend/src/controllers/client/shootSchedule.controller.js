"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    clientShootScheduleService,
} = require("../../services/index");

const {
    getShootScheduleByIdSchema,
    getShootScheduleListSchema,
    getShootScheduleStatsSchema,
} = require("../../validations/client/shootSchedule.validation");

/* ========================= Get Shoot Schedules ========================= */

const getShootSchedules = asyncHandler(async (req, res) => {
    const { error, value } = getShootScheduleListSchema.validate(
        req.query,
        {
            abortEarly: true,
            convert: true,
        }
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const shootSchedules =
        await clientShootScheduleService.getShootSchedules(
            req.user.id,
            value
        );

    return ResponseHelper.success(
        res,
        "Shoot schedules fetched successfully.",
        shootSchedules
    );
});

/* ========================= Get Shoot Schedule Details ========================= */

const getShootSchedule = asyncHandler(async (req, res) => {
    const { error, value } = getShootScheduleByIdSchema.validate(
        req.params,
        {
            abortEarly: true,
            convert: true,
        }
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const shootSchedule =
        await clientShootScheduleService.getShootSchedule(
            req.user.id,
            value.uuid
        );

    return ResponseHelper.success(
        res,
        "Shoot schedule fetched successfully.",
        shootSchedule
    );
});

/* ========================= Get Shoot Schedule Statistics ========================= */

const getShootScheduleStats = asyncHandler(async (req, res) => {
    const { error, value } = getShootScheduleListSchema.validate(
        req.query,
        {
            abortEarly: true,
            convert: true,
        }
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const stats =
        await clientShootScheduleService.getShootScheduleStats(
            req.user.id,
            value
        );

    return ResponseHelper.success(
        res,
        "Shoot schedule statistics fetched successfully.",
        stats
    );
});

/* ========================= Get Upcoming Shoot Schedules ========================= */

const getUpcomingShootSchedules = asyncHandler(async (req, res) => {
    const shootSchedules =
        await clientShootScheduleService.getUpcomingShootSchedules(
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Upcoming shoot schedules fetched successfully.",
        shootSchedules
    );
});

/* ========================= Get Overdue Shoot Schedules ========================= */

const getOverdueShootSchedules = asyncHandler(async (req, res) => {
    const shootSchedules =
        await clientShootScheduleService.getOverdueShootSchedules(
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Overdue shoot schedules fetched successfully.",
        shootSchedules
    );
});

/* ========================= Approve Shoot Schedule ========================= */

const approveShootSchedule = asyncHandler(async (req, res) => {
    const { error, value } = getShootScheduleByIdSchema.validate(
        req.params,
        {
            abortEarly: true,
            convert: true,
        }
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const shootSchedule =
        await clientShootScheduleService.approveShootSchedule(
            req.user.id,
            value.uuid
        );

    return ResponseHelper.success(
        res,
        "Shoot schedule approved successfully.",
        {
            row: shootSchedule,
        }
    );
});

/* ========================= Export ========================= */

module.exports = {
    // List
    getShootSchedules,

    // Details
    getShootSchedule,

    // Approval
    approveShootSchedule,

    // Statistics
    getShootScheduleStats,

    // Upcoming and overdue
    getUpcomingShootSchedules,
    getOverdueShootSchedules,
};