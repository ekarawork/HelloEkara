
"use strict";

const {
    adminSocialCalendarLiveRepository,
} = require("../../repositories/index");

const {
    sequelize,
    employee,
} = require("../../database/models");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

/* =========================================================
   SOCIAL CALENDAR LIVE NOTIFICATION SERVICE
========================================================= */

const adminSocialCalendarLiveNotificationService = require(
    "./adminSocialCalendarLiveNotification.service"
);

/* =========================================================
   SOCIAL CALENDAR LIVE EMAIL SERVICE
========================================================= */

const adminSocialCalendarLiveEmailService = require(
    "./adminSocialCalendarLiveEmail.service"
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

const EMPLOYEE_ALLOWED_STATUSES = [
    "live",
    "completed",
];

/* =========================================================
   SAFE LIFECYCLE SIDE EFFECTS

   Email / notification failure must not break
   the main database workflow.
========================================================= */

const executeLiveSideEffects = async (
    actions,
    liveId
) => {
    const results = await Promise.allSettled(
        actions.map((action) => action())
    );

    results.forEach((result) => {
        if (result.status === "rejected") {
            logger.error(
                `Social Calendar Live side effect failed for live ${liveId}:`,
                result.reason
            );
        }
    });
};

/* =========================================================
   VALIDATION HELPERS
========================================================= */

// Validate date in YYYY-MM-DD format
const validatePostDate = (postDate) => {
    if (
        typeof postDate !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(postDate)
    ) {
        throw new ApiError(
            400,
            "A valid post date in YYYY-MM-DD format is required."
        );
    }

    const [year, month, day] = postDate
        .split("-")
        .map(Number);

    const date = new Date(
        Date.UTC(year, month - 1, day)
    );

    if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day
    ) {
        throw new ApiError(
            400,
            "Invalid post date."
        );
    }

    return postDate;
};

// Validate platform
const validatePlatform = (platform) => {
    if (!ALLOWED_PLATFORMS.includes(platform)) {
        throw new ApiError(
            400,
            "Platform must be either meta or google."
        );
    }
};

// Validate employee
const validateEmployee = async (
    employeeId,
    transaction
) => {
    if (
        !employeeId ||
        !Number.isInteger(Number(employeeId)) ||
        Number(employeeId) <= 0
    ) {
        throw new ApiError(
            400,
            "A valid employee is required."
        );
    }

    const employeeRecord = await employee.findByPk(
        employeeId,
        { transaction }
    );

    if (!employeeRecord) {
        throw new ApiError(
            404,
            "Employee not found."
        );
    }

    return employeeRecord;
};

// Get current local date in YYYY-MM-DD format
const getCurrentDate = () => {
    const date = new Date();

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

/* =========================================================
   CREATE SOCIAL CALENDAR LIVE

   Admin creates live -> Notify and Email Employee
========================================================= */

const createSocialCalendarLive = async (
    payload,
    userId
) => {
    const transaction = await sequelize.transaction();

    try {
        // Validate employee
        await validateEmployee(
            payload.employee_id,
            transaction
        );

        // Validate post date
        validatePostDate(payload.post_date);

        // Validate platform
        validatePlatform(payload.platform);

        // Admin-created live must always start as planned
        const socialCalendarLive =
            await adminSocialCalendarLiveRepository
                .createSocialCalendarLive(
                    {
                        employee_id: payload.employee_id,
                        post_date: payload.post_date,
                        platform: payload.platform,
                        notes: payload.notes || null,

                        status: "planned",

                        created_by: userId,
                        updated_by: userId,
                    },
                    transaction
                );

        await transaction.commit();

        // Get complete live details
        const createdLive =
            await adminSocialCalendarLiveRepository
                .getSocialCalendarLiveDetails(
                    socialCalendarLive.id
                );

        // Notify and email employee after DB commit
        await executeLiveSideEffects(
            [
                // Website notification to employee
                () =>
                    adminSocialCalendarLiveNotificationService
                        .notifyLiveCreated(
                            socialCalendarLive.id
                        ),

                // Email to employee
                () =>
                    adminSocialCalendarLiveEmailService
                        .sendLiveCreatedEmailToEmployee(
                            createdLive
                        ),
            ],
            socialCalendarLive.id
        );

        return createdLive;

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

/* =========================================================
   UPDATE SOCIAL CALENDAR LIVE

   Admin updates live details only.
========================================================= */

const updateSocialCalendarLive = async (
    uuid,
    payload,
    userId
) => {
    const transaction = await sequelize.transaction();

    try {
        // Workflow fields cannot be changed directly
        const restrictedFields = [
            "id",
            "uuid",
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
                `Cannot update ${restrictedField} directly. Use the appropriate Social Calendar Live workflow action.`
            );
        }

        // Find existing live
        const socialCalendarLive =
            await adminSocialCalendarLiveRepository
                .findByUuid(
                    uuid,
                    { transaction }
                );

        if (!socialCalendarLive) {
            throw new ApiError(
                404,
                "Social Calendar Live not found."
            );
        }

        // Cancelled and completed lives cannot be edited
        if (
            ["cancelled", "completed"].includes(
                socialCalendarLive.status
            )
        ) {
            throw new ApiError(
                400,
                "Completed or cancelled lives cannot be updated."
            );
        }

        const updatePayload = {};

        // Validate employee if reassigned
        if (
            Object.prototype.hasOwnProperty.call(
                payload,
                "employee_id"
            )
        ) {
            await validateEmployee(
                payload.employee_id,
                transaction
            );

            updatePayload.employee_id =
                payload.employee_id;
        }

        // Validate post date
        if (
            Object.prototype.hasOwnProperty.call(
                payload,
                "post_date"
            )
        ) {
            updatePayload.post_date =
                validatePostDate(payload.post_date);
        }

        // Validate platform
        if (
            Object.prototype.hasOwnProperty.call(
                payload,
                "platform"
            )
        ) {
            validatePlatform(payload.platform);

            updatePayload.platform =
                payload.platform;
        }

        // Update notes
        if (
            Object.prototype.hasOwnProperty.call(
                payload,
                "notes"
            )
        ) {
            updatePayload.notes =
                payload.notes || null;
        }

        if (!Object.keys(updatePayload).length) {
            throw new ApiError(
                400,
                "No valid fields provided for update."
            );
        }

        updatePayload.updated_by = userId;

        await adminSocialCalendarLiveRepository
            .updateSocialCalendarLive(
                socialCalendarLive,
                updatePayload,
                transaction
            );

        await transaction.commit();

        // Get updated live details
        const updatedLive =
            await adminSocialCalendarLiveRepository
                .getSocialCalendarLiveDetails(
                    socialCalendarLive.id
                );

        // Notify and email assigned employee
        await executeLiveSideEffects(
            [
                () =>
                    adminSocialCalendarLiveNotificationService
                        .notifyLiveUpdated(
                            socialCalendarLive.id
                        ),

                () =>
                    adminSocialCalendarLiveEmailService
                        .sendLiveUpdatedEmailToEmployee(
                            updatedLive
                        ),
            ],
            socialCalendarLive.id
        );

        return updatedLive;

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

/* =========================================================
   CANCEL SOCIAL CALENDAR LIVE

   Admin cancels live -> Notify and Email Employee
========================================================= */

const cancelSocialCalendarLive = async (
    uuid,
    userId
) => {
    const transaction = await sequelize.transaction();

    try {
        const socialCalendarLive =
            await adminSocialCalendarLiveRepository
                .findByUuid(
                    uuid,
                    { transaction }
                );

        if (!socialCalendarLive) {
            throw new ApiError(
                404,
                "Social Calendar Live not found."
            );
        }

        if (
            ["completed", "cancelled"].includes(
                socialCalendarLive.status
            )
        ) {
            throw new ApiError(
                400,
                `Cannot cancel a ${socialCalendarLive.status} live.`
            );
        }

        await adminSocialCalendarLiveRepository
            .updateSocialCalendarLive(
                socialCalendarLive,
                {
                    status: "cancelled",
                    updated_by: userId,
                },
                transaction
            );

        await transaction.commit();

        const cancelledLive =
            await adminSocialCalendarLiveRepository
                .getSocialCalendarLiveDetails(
                    socialCalendarLive.id
                );

        await executeLiveSideEffects(
            [
                () =>
                    adminSocialCalendarLiveNotificationService
                        .notifyLiveCancelled(
                            socialCalendarLive.id
                        ),

                () =>
                    adminSocialCalendarLiveEmailService
                        .sendLiveCancelledEmailToEmployee(
                            cancelledLive
                        ),
            ],
            socialCalendarLive.id
        );

        return cancelledLive;

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

/* =========================================================
   UPDATE SOCIAL CALENDAR LIVE STATUS

   Employee updates live status -> Notify and Email Admin
========================================================= */

const updateSocialCalendarLiveStatus = async (
    uuid,
    status,
    userId
) => {
    const transaction = await sequelize.transaction();

    try {
        if (!EMPLOYEE_ALLOWED_STATUSES.includes(status)) {
            throw new ApiError(
                400,
                "Employee can only update live status to live or completed."
            );
        }

        const socialCalendarLive =
            await adminSocialCalendarLiveRepository
                .findByUuid(
                    uuid,
                    { transaction }
                );

        if (!socialCalendarLive) {
            throw new ApiError(
                404,
                "Social Calendar Live not found."
            );
        }

        if (socialCalendarLive.status !== "planned" &&
            socialCalendarLive.status !== "live") {
            throw new ApiError(
                400,
                "This live status cannot be updated."
            );
        }

        // Employee must own the assigned live
        const assignedEmployee = await employee.findByPk(
            socialCalendarLive.employee_id,
            { transaction }
        );

        if (!assignedEmployee) {
            throw new ApiError(
                404,
                "Assigned employee not found."
            );
        }

        // Verify employee user mapping
        if (
            Number(assignedEmployee.user_id) !==
            Number(userId)
        ) {
            throw new ApiError(
                403,
                "You are not authorized to update this live."
            );
        }

        // Completed live cannot be reopened
        if (
            socialCalendarLive.status === "completed"
        ) {
            throw new ApiError(
                400,
                "Completed live cannot be updated."
            );
        }

        await adminSocialCalendarLiveRepository
            .updateSocialCalendarLive(
                socialCalendarLive,
                {
                    status,
                    updated_by: userId,
                },
                transaction
            );

        await transaction.commit();

        const updatedLive =
            await adminSocialCalendarLiveRepository
                .getSocialCalendarLiveDetails(
                    socialCalendarLive.id
                );

        const actions = [];

        if (status === "completed") {
            actions.push(
                () =>
                    adminSocialCalendarLiveNotificationService
                        .notifyLiveCompleted(
                            socialCalendarLive.id
                        )
            );

            actions.push(
                () =>
                    adminSocialCalendarLiveEmailService
                        .sendLiveCompletedEmailToAdmin(
                            updatedLive
                        )
            );
        } else {
            actions.push(
                () =>
                    adminSocialCalendarLiveNotificationService
                        .notifyLiveStatusUpdated(
                            socialCalendarLive.id
                        )
            );

            actions.push(
                () =>
                    adminSocialCalendarLiveEmailService
                        .sendLiveStatusUpdatedEmailToAdmin(
                            updatedLive
                        )
            );
        }

        await executeLiveSideEffects(
            actions,
            socialCalendarLive.id
        );

        return updatedLive;

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

/* =========================================================
   GET SOCIAL CALENDAR LIVE
========================================================= */

const getSocialCalendarLive = async (uuid) => {
    const socialCalendarLive =
        await adminSocialCalendarLiveRepository
            .findByUuid(uuid);

    if (!socialCalendarLive) {
        throw new ApiError(
            404,
            "Social Calendar Live not found."
        );
    }

    const live =
        await adminSocialCalendarLiveRepository
            .getSocialCalendarLiveDetails(
                socialCalendarLive.id
            );

    if (!live) {
        throw new ApiError(
            404,
            "Social Calendar Live not found."
        );
    }

    return live;
};

/* =========================================================
   GET SOCIAL CALENDAR LIVES
========================================================= */

const getSocialCalendarLives = async (query = {}) => {
    if (
        query.platform &&
        !ALLOWED_PLATFORMS.includes(query.platform)
    ) {
        throw new ApiError(
            400,
            "Invalid platform filter."
        );
    }

    if (
        query.status &&
        !ALLOWED_STATUSES.includes(query.status)
    ) {
        throw new ApiError(
            400,
            "Invalid status filter."
        );
    }

    if (query.start_date) {
        validatePostDate(query.start_date);
    }

    if (query.end_date) {
        validatePostDate(query.end_date);
    }

    if (
        query.start_date &&
        query.end_date &&
        query.start_date > query.end_date
    ) {
        throw new ApiError(
            400,
            "Start date cannot be greater than end date."
        );
    }

    return await adminSocialCalendarLiveRepository
        .getSocialCalendarLives(query);
};

/* =========================================================
   DELETE SOCIAL CALENDAR LIVE

   Permanent delete
========================================================= */

const deleteSocialCalendarLive = async (uuid) => {
    const transaction = await sequelize.transaction();

    try {
        const socialCalendarLive =
            await adminSocialCalendarLiveRepository
                .findByUuid(
                    uuid,
                    { transaction }
                );

        if (!socialCalendarLive) {
            throw new ApiError(
                404,
                "Social Calendar Live not found."
            );
        }

        await adminSocialCalendarLiveRepository
            .deleteSocialCalendarLive(
                socialCalendarLive,
                transaction
            );

        await transaction.commit();

        return true;

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

/* =========================================================
   PROCESS OVERDUE SOCIAL CALENDAR LIVES

   Planned lives whose date has passed become Overdue.
   Notify and email both employee and admin.
========================================================= */

const processOverdueSocialCalendarLives = async (
    currentDate = getCurrentDate()
) => {
    validatePostDate(currentDate);

    try {
        // Find planned lives whose dates have passed
        const overdueLives =
            await adminSocialCalendarLiveRepository
                .getOverdueLives(currentDate);

        const processedLives = [];

        for (const live of overdueLives) {
            const transaction =
                await sequelize.transaction();

            try {
                // Atomically update only if still planned
                const result =
                    await adminSocialCalendarLiveRepository
                        .markLiveAsOverdue(
                            live.id,
                            currentDate
                        );

                const affectedRows =
                    Array.isArray(result)
                        ? result[0]
                        : result;

                await transaction.commit();

                if (!affectedRows) {
                    continue;
                }

                const overdueLive =
                    await adminSocialCalendarLiveRepository
                        .getSocialCalendarLiveDetails(
                            live.id
                        );

                if (!overdueLive) {
                    continue;
                }

                processedLives.push(overdueLive);

                await executeLiveSideEffects(
                    [
                        // Notify employee and admin
                        () =>
                            adminSocialCalendarLiveNotificationService
                                .notifyLiveOverdue(
                                    live.id
                                ),

                        // Email employee
                        () =>
                            adminSocialCalendarLiveEmailService
                                .sendLiveOverdueEmailToEmployee(
                                    overdueLive
                                ),

                        // Email admin
                        () =>
                            adminSocialCalendarLiveEmailService
                                .sendLiveOverdueEmailToAdmin(
                                    overdueLive
                                ),
                    ],
                    live.id
                );

            } catch (error) {
                if (!transaction.finished) {
                    await transaction.rollback();
                }

                logger.error(
                    `Failed to process overdue Social Calendar Live ${live.id}:`,
                    error
                );
            }
        }

        return processedLives;

    } catch (error) {
        logger.error(error);
        throw error;
    }
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    createSocialCalendarLive,
    updateSocialCalendarLive,
    cancelSocialCalendarLive,
    updateSocialCalendarLiveStatus,

    getSocialCalendarLive,
    getSocialCalendarLives,

    deleteSocialCalendarLive,

    processOverdueSocialCalendarLives,
};
