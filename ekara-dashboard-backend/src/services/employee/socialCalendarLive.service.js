
"use strict";

const {
    employeeSocialCalendarLiveRepository,
} = require("../../repositories/index");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

const adminSocialCalendarLiveNotificationService = require(
    "../admin/adminSocialCalendarLiveNotification.service"
);

const adminSocialCalendarLiveEmailService = require(
    "../admin/adminSocialCalendarLiveEmail.service"
);

/* =========================================================
   SIDE EFFECTS
========================================================= */

// Notification/email failures should not break the status update.
const executeLiveSideEffects = async (actions, liveId) => {
    const results = await Promise.allSettled(
        actions.map((action) => action())
    );

    results.forEach((result, index) => {
        if (result.status === "rejected") {
            logger.error(
                `Social Calendar Live side effect ${index + 1} failed for live ${liveId}:`,
                result.reason
            );
        }
    });
};

/* =========================================================
   DATE VALIDATION
========================================================= */

const isValidDate = (date) => {
    if (
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
        return false;
    }

    const parsedDate = new Date(
        `${date}T00:00:00.000Z`
    );

    return (
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date
    );
};

/* =========================================================
   EMPLOYEE AUTHENTICATION
========================================================= */

const validateEmployee = (employeeId) => {
    if (!employeeId) {
        throw new ApiError(
            401,
            "Employee authentication is required."
        );
    }
};

/* =========================================================
   GET EMPLOYEE SOCIAL CALENDAR LIVE DASHBOARD
========================================================= */

const getEmployeeSocialCalendarLiveDashboard = async (
    employeeId,
    {
        startDate,
        endDate,
        platform,
        status,
    } = {}
) => {
    /* ========================= Authentication ========================= */

    validateEmployee(employeeId);

    /* ========================= Date Validation ========================= */

    if (startDate && !isValidDate(startDate)) {
        throw new ApiError(
            400,
            "Start date must be a valid date in YYYY-MM-DD format."
        );
    }

    if (endDate && !isValidDate(endDate)) {
        throw new ApiError(
            400,
            "End date must be a valid date in YYYY-MM-DD format."
        );
    }

    if (
        startDate &&
        endDate &&
        startDate > endDate
    ) {
        throw new ApiError(
            400,
            "Start date cannot be greater than end date."
        );
    }

    /* ========================= Platform Validation ========================= */

    const allowedPlatforms = [
        "meta",
        "google",
    ];

    if (
        platform &&
        !allowedPlatforms.includes(platform)
    ) {
        throw new ApiError(
            400,
            "Invalid social calendar live platform."
        );
    }

    /* ========================= Status Validation ========================= */

    const allowedStatuses = [
        "planned",
        "live",
        "completed",
        "cancelled",
        "Overdue",
    ];

    if (
        status &&
        !allowedStatuses.includes(status)
    ) {
        throw new ApiError(
            400,
            "Invalid social calendar live status."
        );
    }

    /* ========================= Get Lives ========================= */

    const lives =
        await employeeSocialCalendarLiveRepository
            .getEmployeeSocialCalendarLives({
                employee_id: employeeId,
                start_date: startDate,
                end_date: endDate,
                platform,
                status,
            });

    return {
        rows: lives,
    };
};

/* =========================================================
   GET EMPLOYEE SOCIAL CALENDAR LIVE DETAILS
========================================================= */

const getEmployeeSocialCalendarLive = async (
    employeeId,
    uuid
) => {
    /* ========================= Authentication ========================= */

    validateEmployee(employeeId);

    /* ========================= UUID Validation ========================= */

    if (
        !uuid ||
        typeof uuid !== "string"
    ) {
        throw new ApiError(
            400,
            "Valid social calendar live UUID is required."
        );
    }

    /* ========================= Repository ========================= */

    const live =
        await employeeSocialCalendarLiveRepository
            .getEmployeeSocialCalendarLiveByUuid({
                employee_id: employeeId,
                uuid,
            });

    if (!live) {
        throw new ApiError(
            404,
            "Social calendar live not found."
        );
    }

    return {
        row: live,
    };
};

/* =========================================================
   UPDATE EMPLOYEE SOCIAL CALENDAR LIVE STATUS
========================================================= */

const updateEmployeeSocialCalendarLiveStatus = async (
    employeeId,
    uuid,
    status,
    userId
) => {
    /* ========================= Authentication ========================= */

    validateEmployee(employeeId);

    if (!userId) {
        throw new ApiError(
            401,
            "Employee user authentication is required."
        );
    }

    /* ========================= UUID Validation ========================= */

    if (
        !uuid ||
        typeof uuid !== "string"
    ) {
        throw new ApiError(
            400,
            "Valid social calendar live UUID is required."
        );
    }

    /* ========================= Status Validation ========================= */

    const allowedStatuses = [
        "live",
        "completed",
    ];

    if (!allowedStatuses.includes(status)) {
        throw new ApiError(
            400,
            "Employee can only update a Live record to live or completed."
        );
    }

    /* ========================= Repository ========================= */

    const result =
        await employeeSocialCalendarLiveRepository
            .updateEmployeeSocialCalendarLiveStatus({
                employee_id: employeeId,
                uuid,
                status,
                updated_by: userId,
            });

    /* ========================= Not Found ========================= */

    if (result.outcome === "NOT_FOUND") {
        throw new ApiError(
            404,
            "Social calendar live not found."
        );
    }

    /* ========================= Invalid Status ========================= */

    if (result.outcome === "INVALID_STATUS") {
        throw new ApiError(
            409,
            `This Live record cannot be updated because its current status is "${result.currentStatus}". Allowed transitions are planned to live and live to completed.`
        );
    }

    /* ========================= Updated Record ========================= */

    const updatedLive = result.live;

    if (!updatedLive) {
        throw new ApiError(
            500,
            "Unable to retrieve the updated social calendar live record."
        );
    }

    /* ========================= Admin Notifications & Emails ========================= */

    const actions = [];

    if (status === "live") {
        actions.push(
            () =>
                adminSocialCalendarLiveNotificationService
                    .notifyLiveStatusUpdated(updatedLive.id)
        );

        actions.push(
            () =>
                adminSocialCalendarLiveEmailService
                    .sendLiveStatusUpdatedEmailToAdmin(updatedLive)
        );
    }

    if (status === "completed") {
        actions.push(
            () =>
                adminSocialCalendarLiveNotificationService
                    .notifyLiveCompleted(updatedLive.id)
        );

        actions.push(
            () =>
                adminSocialCalendarLiveEmailService
                    .sendLiveCompletedEmailToAdmin(updatedLive)
        );
    }

    if (actions.length > 0) {
        await executeLiveSideEffects(
            actions,
            updatedLive.id
        );
    }

    return {
        row: updatedLive,
    };
};

/* =========================================================
   EXPORT
========================================================= */

module.exports = {
    getEmployeeSocialCalendarLiveDashboard,
    getEmployeeSocialCalendarLive,
    updateEmployeeSocialCalendarLiveStatus,
};
