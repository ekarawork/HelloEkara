"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    employeeShootScheduleService,
} = require("../../services/index");

const {
    getShootScheduleListSchema,
    getShootScheduleByUuidSchema,
    getUpcomingShootSchedulesSchema,
    getOverdueShootSchedulesSchema,
    getShootScheduleStatsSchema,
} = require("../../validations/employee/shootSchedule.validation");

/* =========================================================
   GET EMPLOYEE SHOOT SCHEDULE DASHBOARD
========================================================= */

const getShootScheduleDashboard =
    asyncHandler(async (req, res) => {

        // Validate query parameters
        const { error, value } =
            getShootScheduleListSchema.validate(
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

        const employeeId = req.employee?.id;

        const dashboard =
            await employeeShootScheduleService
                .getEmployeeShootScheduleDashboard(
                    employeeId,
                    value
                );

        return ResponseHelper.success(
            res,
            "Employee shoot schedule dashboard fetched successfully.",
            dashboard
        );
    });

/* =========================================================
   GET EMPLOYEE SHOOT SCHEDULE DETAILS
========================================================= */

const getShootSchedule =
    asyncHandler(async (req, res) => {

        // Validate UUID
        const { error, value } =
            getShootScheduleByUuidSchema.validate(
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

        const employeeId = req.employee?.id;

        const result =
            await employeeShootScheduleService
                .getEmployeeShootSchedule(
                    employeeId,
                    value.uuid
                );

        return ResponseHelper.success(
            res,
            "Employee shoot schedule details fetched successfully.",
            result
        );
    });

/* =========================================================
   GET EMPLOYEE UPCOMING SHOOTS
========================================================= */

const getUpcomingShootSchedules =
    asyncHandler(async (req, res) => {

        // Validate query parameters
        const { error, value } =
            getUpcomingShootSchedulesSchema.validate(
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

        const employeeId = req.employee?.id;

        const result =
            await employeeShootScheduleService
                .getEmployeeUpcomingShootSchedules(
                    employeeId,
                    value.currentDate
                );

        return ResponseHelper.success(
            res,
            "Employee upcoming shoot schedules fetched successfully.",
            result
        );
    });

/* =========================================================
   GET EMPLOYEE OVERDUE SHOOTS
========================================================= */

const getOverdueShootSchedules =
    asyncHandler(async (req, res) => {

        // Validate query parameters
        const { error, value } =
            getOverdueShootSchedulesSchema.validate(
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

        const employeeId = req.employee?.id;

        const result =
            await employeeShootScheduleService
                .getEmployeeOverdueShootSchedules(
                    employeeId,
                    value.currentDate
                );

        return ResponseHelper.success(
            res,
            "Employee overdue shoot schedules fetched successfully.",
            result
        );
    });

/* =========================================================
   GET EMPLOYEE SHOOT SCHEDULE STATISTICS
========================================================= */

const getShootScheduleStats =
    asyncHandler(async (req, res) => {

        // Validate query parameters
        const { error, value } =
            getShootScheduleStatsSchema.validate(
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

        const employeeId = req.employee?.id;

        const result =
            await employeeShootScheduleService
                .getEmployeeShootScheduleStats(
                    employeeId,
                    value
                );

        return ResponseHelper.success(
            res,
            "Employee shoot schedule statistics fetched successfully.",
            result
        );
    });

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getShootScheduleDashboard,
    getShootSchedule,
    getUpcomingShootSchedules,
    getOverdueShootSchedules,
    getShootScheduleStats,
};