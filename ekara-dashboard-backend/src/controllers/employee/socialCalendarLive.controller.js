
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    employeeSocialCalendarLiveService,
} = require("../../services/index");

const {
    createSocialCalendarLiveSchema,
    updateSocialCalendarLiveSchema,
    getSocialCalendarLiveByUuidSchema,
    getSocialCalendarLiveListSchema,
    updateSocialCalendarLiveStatusSchema,
} = require("../../validations/employee/socialCalendarLive.validation");

/* =========================================================
   CREATE EMPLOYEE SOCIAL CALENDAR LIVE
========================================================= */

const createSocialCalendarLive =
    asyncHandler(async (req, res) => {

        // Validate request body
        const { error, value } =
            createSocialCalendarLiveSchema.validate(
                req.body,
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
        const userId = req.user?.id;

        const result =
            await employeeSocialCalendarLiveService
                .createEmployeeSocialCalendarLive(
                    employeeId,
                    value,
                    userId
                );

        return ResponseHelper.success(
            res,
            "Social calendar live created successfully.",
            result,
            201
        );
    });

/* =========================================================
   GET EMPLOYEE SOCIAL CALENDAR LIVE DASHBOARD
========================================================= */

const getSocialCalendarLiveDashboard =
    asyncHandler(async (req, res) => {

        // Validate query parameters
        const { error, value } =
            getSocialCalendarLiveListSchema.validate(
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

        const query = {
            startDate: value.startDate,
            endDate: value.endDate,
            platform: value.platform,
            status: value.status,
        };

        const dashboard =
            await employeeSocialCalendarLiveService
                .getEmployeeSocialCalendarLiveDashboard(
                    employeeId,
                    query
                );

        return ResponseHelper.success(
            res,
            "Employee Social Calendar Live dashboard fetched successfully.",
            dashboard
        );
    });

/* =========================================================
   GET EMPLOYEE SOCIAL CALENDAR LIVE DETAILS
========================================================= */

const getSocialCalendarLive =
    asyncHandler(async (req, res) => {

        // Validate UUID
        const { error, value } =
            getSocialCalendarLiveByUuidSchema.validate(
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
            await employeeSocialCalendarLiveService
                .getEmployeeSocialCalendarLive(
                    employeeId,
                    value.uuid
                );

        return ResponseHelper.success(
            res,
            "Employee Social Calendar Live details fetched successfully.",
            result
        );
    });

/* =========================================================
   UPDATE EMPLOYEE SOCIAL CALENDAR LIVE
========================================================= */

const updateSocialCalendarLive =
    asyncHandler(async (req, res) => {

        // Validate request body
        const { error, value } =
            updateSocialCalendarLiveSchema.validate(
                req.body,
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

        // Validate UUID
        const uuidValidation =
            getSocialCalendarLiveByUuidSchema.validate(
                req.params,
                {
                    abortEarly: true,
                    convert: true,
                }
            );

        if (uuidValidation.error) {
            return ResponseHelper.error(
                res,
                uuidValidation.error.details[0].message,
                null,
                422
            );
        }

        const employeeId = req.employee?.id;
        const userId = req.user?.id;

        const result =
            await employeeSocialCalendarLiveService
                .updateEmployeeSocialCalendarLive(
                    employeeId,
                    uuidValidation.value.uuid,
                    value,
                    userId
                );

        return ResponseHelper.success(
            res,
            "Social calendar live updated successfully.",
            result
        );
    });

/* =========================================================
   UPDATE EMPLOYEE SOCIAL CALENDAR LIVE STATUS
========================================================= */

const updateSocialCalendarLiveStatus =
    asyncHandler(async (req, res) => {

        // Validate request body
        const { error, value } =
            updateSocialCalendarLiveStatusSchema.validate(
                req.body,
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

        // Validate UUID
        const uuidValidation =
            getSocialCalendarLiveByUuidSchema.validate(
                req.params,
                {
                    abortEarly: true,
                    convert: true,
                }
            );

        if (uuidValidation.error) {
            return ResponseHelper.error(
                res,
                uuidValidation.error.details[0].message,
                null,
                422
            );
        }

        const employeeId = req.employee?.id;
        const userId = req.user?.id;

        const result =
            await employeeSocialCalendarLiveService
                .updateEmployeeSocialCalendarLiveStatus(
                    employeeId,
                    uuidValidation.value.uuid,
                    value.status,
                    userId
                );

        return ResponseHelper.success(
            res,
            value.status === "live"
                ? "Social calendar live status updated to live successfully."
                : "Social calendar live marked as completed successfully.",
            result
        );
    });

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    createSocialCalendarLive,
    getSocialCalendarLiveDashboard,
    getSocialCalendarLive,
    updateSocialCalendarLive,
    updateSocialCalendarLiveStatus,
};
