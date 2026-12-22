
"use strict";

const {
    employeeSocialCalendarLiveRepository,
} = require("../../repositories/index");

const {
    sequelize,
} = require("../../database/models");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

const adminSocialCalendarLiveNotificationService = require(
    "../admin/adminSocialCalendarLiveNotification.service"
);

const adminSocialCalendarLiveEmailService = require(
    "../admin/adminSocialCalendarLiveEmail.service"
);

/* =========================================================
   CONSTANTS
========================================================= */

const ALLOWED_PLATFORMS = [
    "meta",
    "google",
];

const ALLOWED_STATUSES = [
    "planned",
    "live",
    "completed",
    "cancelled",
    "Overdue",
];

/* =========================================================
   SIDE EFFECTS
========================================================= */

// Notification/email failures should not break the main operation.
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
   AUTHENTICATION
========================================================= */

const validateEmployee = (employeeId) => {
    if (!employeeId) {
        throw new ApiError(
            401,
            "Employee authentication is required."
        );
    }
};

const validateUser = (userId) => {
    if (!userId) {
        throw new ApiError(
            401,
            "Employee user authentication is required."
        );
    }
};

/* =========================================================
   VALIDATION HELPERS
========================================================= */

const validatePostDate = (postDate) => {
    if (!isValidDate(postDate)) {
        throw new ApiError(
            400,
            "Live date must be a valid date in YYYY-MM-DD format."
        );
    }
};

const validatePlatform = (platform) => {
    if (
        typeof platform !== "string" ||
        !ALLOWED_PLATFORMS.includes(platform)
    ) {
        throw new ApiError(
            400,
            "Invalid social calendar live platform."
        );
    }
};

const validateNotes = (notes) => {
    if (
        notes !== undefined &&
        notes !== null &&
        typeof notes !== "string"
    ) {
        throw new ApiError(
            400,
            "Live notes must be a valid string."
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

    if (
        platform &&
        !ALLOWED_PLATFORMS.includes(platform)
    ) {
        throw new ApiError(
            400,
            "Invalid social calendar live platform."
        );
    }

    /* ========================= Status Validation ========================= */

    if (
        status &&
        !ALLOWED_STATUSES.includes(status)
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
    validateEmployee(employeeId);

    if (
        !uuid ||
        typeof uuid !== "string"
    ) {
        throw new ApiError(
            400,
            "Valid social calendar live UUID is required."
        );
    }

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
   CREATE EMPLOYEE SOCIAL CALENDAR LIVE
========================================================= */

const createEmployeeSocialCalendarLive = async (
    employeeId,
    payload,
    userId
) => {
    validateEmployee(employeeId);
    validateUser(userId);

    if (
        !payload ||
        typeof payload !== "object" ||
        Array.isArray(payload)
    ) {
        throw new ApiError(
            400,
            "Valid social calendar live data is required."
        );
    }

    const {
        post_date,
        platform,
        notes,
    } = payload;

    /* ========================= Validation ========================= */

    validatePostDate(post_date);
    validatePlatform(platform);
    validateNotes(notes);

    /* ========================= Transaction ========================= */

    const transaction = await sequelize.transaction();

    let createdLive;

    try {
        createdLive =
            await employeeSocialCalendarLiveRepository
                .createEmployeeSocialCalendarLive(
                    {
                        employee_id: employeeId,
                        post_date,
                        platform,
                        notes: notes?.trim() || null,

                        // Employee-created records always start as planned.
                        status: "planned",

                        created_by: userId,
                        updated_by: userId,
                    },
                    transaction
                );

        if (!createdLive?.uuid) {
            throw new Error(
                "Created Social Calendar Live UUID is missing."
            );
        }

        await transaction.commit();
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(
            "Employee Social Calendar Live creation failed:",
            error
        );

        if (error instanceof ApiError) {
            throw error;
        }

        throw new ApiError(
            500,
            "Unable to create social calendar live."
        );
    }

    /* ========================= Fetch Created Record ========================= */

    const live =
        await employeeSocialCalendarLiveRepository
            .getEmployeeSocialCalendarLiveByUuid({
                employee_id: employeeId,
                uuid: createdLive.uuid,
            });

    if (!live) {
        throw new ApiError(
            500,
            "Social calendar live was created but could not be retrieved."
        );
    }

    /* ========================= Admin Notifications & Emails ========================= */

    const actions = [
        () =>
            adminSocialCalendarLiveNotificationService
                .notifyEmployeeLiveCreated(live.id),

        () =>
            adminSocialCalendarLiveEmailService
                .sendEmployeeLiveCreatedEmailToAdmin(live),
    ];

    await executeLiveSideEffects(
        actions,
        live.id
    );

    return {
        row: live,
    };
};

/* =========================================================
   UPDATE EMPLOYEE SOCIAL CALENDAR LIVE
========================================================= */

const updateEmployeeSocialCalendarLive = async (
    employeeId,
    uuid,
    payload,
    userId
) => {
    validateEmployee(employeeId);
    validateUser(userId);

    if (
        !uuid ||
        typeof uuid !== "string"
    ) {
        throw new ApiError(
            400,
            "Valid social calendar live UUID is required."
        );
    }

    if (
        !payload ||
        typeof payload !== "object" ||
        Array.isArray(payload)
    ) {
        throw new ApiError(
            400,
            "Valid social calendar live data is required."
        );
    }

    /* ========================= Prevent System Field Updates ========================= */

    const restrictedFields = [
        "id",
        "uuid",
        "employee_id",
        "status",
        "created_by",
        "updated_by",
        "createdAt",
        "updatedAt",
    ];

    const restrictedField = restrictedFields.find(
        (field) =>
            Object.prototype.hasOwnProperty.call(
                payload,
                field
            )
    );

    if (restrictedField) {
        throw new ApiError(
            400,
            `The "${restrictedField}" field cannot be updated.`
        );
    }

    /* ========================= Find Existing Record ========================= */

    const transaction = await sequelize.transaction();

    let updatedUuid = uuid;

    try {
        const existingLive =
            await employeeSocialCalendarLiveRepository
                .findEmployeeSocialCalendarLiveByUuid({
                    employee_id: employeeId,
                    uuid,
                    transaction,
                });

        if (!existingLive) {
            throw new ApiError(
                404,
                "Social calendar live not found."
            );
        }

        /* ========================= Status Restriction ========================= */

        if (
            ["completed", "cancelled"].includes(
                existingLive.status
            )
        ) {
            throw new ApiError(
                409,
                `A ${existingLive.status} Live record cannot be edited.`
            );
        }

        /* ========================= Validate Editable Fields ========================= */

        const updatePayload = {};

        if (
            Object.prototype.hasOwnProperty.call(
                payload,
                "post_date"
            )
        ) {
            validatePostDate(payload.post_date);
            updatePayload.post_date = payload.post_date;
        }

        if (
            Object.prototype.hasOwnProperty.call(
                payload,
                "platform"
            )
        ) {
            validatePlatform(payload.platform);
            updatePayload.platform = payload.platform;
        }

        if (
            Object.prototype.hasOwnProperty.call(
                payload,
                "notes"
            )
        ) {
            validateNotes(payload.notes);
            updatePayload.notes =
                payload.notes?.trim() || null;
        }

        if (!Object.keys(updatePayload).length) {
            throw new ApiError(
                400,
                "At least one valid field is required to update the live record."
            );
        }

        updatePayload.updated_by = userId;

        /* ========================= Update Record ========================= */

        await employeeSocialCalendarLiveRepository
            .updateEmployeeSocialCalendarLive(
                existingLive,
                updatePayload,
                transaction
            );

        await transaction.commit();
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        if (error instanceof ApiError) {
            throw error;
        }

        logger.error(
            `Employee Social Calendar Live update failed for ${uuid}:`,
            error
        );

        throw new ApiError(
            500,
            "Unable to update social calendar live."
        );
    }

    /* ========================= Fetch Updated Record ========================= */

    const updatedLive =
        await employeeSocialCalendarLiveRepository
            .getEmployeeSocialCalendarLiveByUuid({
                employee_id: employeeId,
                uuid: updatedUuid,
            });

    if (!updatedLive) {
        throw new ApiError(
            500,
            "Social calendar live was updated but could not be retrieved."
        );
    }

    /* ========================= Admin Notifications & Emails ========================= */

    const actions = [
        () =>
            adminSocialCalendarLiveNotificationService
                .notifyEmployeeLiveUpdated(updatedLive.id),

        () =>
            adminSocialCalendarLiveEmailService
                .sendEmployeeLiveUpdatedEmailToAdmin(updatedLive),
    ];

    await executeLiveSideEffects(
        actions,
        updatedLive.id
    );

    return {
        row: updatedLive,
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
    validateEmployee(employeeId);
    validateUser(userId);

    if (
        !uuid ||
        typeof uuid !== "string"
    ) {
        throw new ApiError(
            400,
            "Valid social calendar live UUID is required."
        );
    }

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

    if (result.outcome === "NOT_FOUND") {
        throw new ApiError(
            404,
            "Social calendar live not found."
        );
    }

    if (result.outcome === "INVALID_STATUS") {
        throw new ApiError(
            409,
            `This Live record cannot be updated because its current status is "${result.currentStatus}". Allowed transitions are planned to live and live to completed.`
        );
    }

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
   EXPORTS
========================================================= */

module.exports = {
    getEmployeeSocialCalendarLiveDashboard,
    getEmployeeSocialCalendarLive,

    createEmployeeSocialCalendarLive,
    updateEmployeeSocialCalendarLive,

    updateEmployeeSocialCalendarLiveStatus,
};
