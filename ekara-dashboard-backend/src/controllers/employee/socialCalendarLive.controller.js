
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    employeeSocialCalendarLiveService,
} = require("../../services/index");

/* =========================================================
   GET EMPLOYEE SOCIAL CALENDAR LIVE DASHBOARD
========================================================= */

// Get Live records assigned to authenticated employee
const getSocialCalendarLiveDashboard =
    asyncHandler(async (req, res) => {
        /* ========================= AUTHENTICATED EMPLOYEE ========================= */

        const employeeId = req.employee?.id;

        /* ========================= QUERY ========================= */

        const query = {
            startDate:
                req.query.startDate || undefined,

            endDate:
                req.query.endDate || undefined,

            platform:
                req.query.platform || undefined,

            status:
                req.query.status || undefined,
        };

        /* ========================= SERVICE ========================= */

        const dashboard =
            await employeeSocialCalendarLiveService
                .getEmployeeSocialCalendarLiveDashboard(
                    employeeId,
                    query
                );

        /* ========================= RESPONSE ========================= */

        return ResponseHelper.success(
            res,
            "Employee Social Calendar Live dashboard fetched successfully.",
            dashboard
        );
    });

/* =========================================================
   GET EMPLOYEE SOCIAL CALENDAR LIVE DETAILS
========================================================= */

// Get a specific Live record assigned to authenticated employee
const getSocialCalendarLive =
    asyncHandler(async (req, res) => {
        /* ========================= AUTHENTICATED EMPLOYEE ========================= */

        const employeeId = req.employee?.id;

        /* ========================= LIVE UUID ========================= */

        const { uuid } = req.params;

        /* ========================= SERVICE ========================= */

        const result =
            await employeeSocialCalendarLiveService
                .getEmployeeSocialCalendarLive(
                    employeeId,
                    uuid
                );

        /* ========================= RESPONSE ========================= */

        return ResponseHelper.success(
            res,
            "Employee Social Calendar Live details fetched successfully.",
            result
        );
    });

/* =========================================================
   UPDATE EMPLOYEE SOCIAL CALENDAR LIVE STATUS
========================================================= */

// Employee updates their assigned Live status
const updateSocialCalendarLiveStatus =
    asyncHandler(async (req, res) => {
        /* ========================= AUTHENTICATED EMPLOYEE ========================= */

        const employeeId = req.employee?.id;
        const userId = req.user?.id;

        /* ========================= LIVE UUID ========================= */

        const { uuid } = req.params;

        /* ========================= REQUEST BODY ========================= */

        const { status } = req.body;

        /* ========================= SERVICE ========================= */

        const result =
            await employeeSocialCalendarLiveService
                .updateEmployeeSocialCalendarLiveStatus(
                    employeeId,
                    uuid,
                    status,
                    userId
                );

        /* ========================= RESPONSE ========================= */

        return ResponseHelper.success(
            res,
            status === "live"
                ? "Social calendar live status updated to live successfully."
                : "Social calendar live marked as completed successfully.",
            result
        );
    });

/* =========================================================
   EXPORT
========================================================= */

module.exports = {
    getSocialCalendarLiveDashboard,
    getSocialCalendarLive,
    updateSocialCalendarLiveStatus,
};
