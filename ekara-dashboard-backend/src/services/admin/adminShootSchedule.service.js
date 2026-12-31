"use strict";

const {
    adminShootScheduleRepository,
    adminClientRepository,
} = require("../../repositories/index");

const {
    sequelize,
    employee,
} = require("../../database/models");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

const adminShootScheduleNotificationService = require(
    "./adminShootScheduleNotification.service"
);

const adminShootScheduleEmailService = require(
    "./adminShootScheduleEmail.service"
);

/* =========================================================
   EXECUTE NOTIFICATION AND EMAIL SIDE EFFECTS
   Database commit ke baad execute honge.
========================================================= */

const executeShootScheduleSideEffects = async (
    actions,
    scheduleId
) => {
    const results = await Promise.allSettled(
        actions.map((action) => action())
    );

    results.forEach((result, index) => {
        if (result.status === "rejected") {
            logger.error(
                `Shoot schedule side effect ${index} failed for schedule ${scheduleId}:`,
                result.reason
            );
        }
    });
};

/* =========================================================
   VALIDATE CLIENT
========================================================= */

const validateClient = async (
    clientId,
    transaction
) => {
    if (!clientId) {
        throw new ApiError(
            400,
            "Client is required."
        );
    }

    const client = await adminClientRepository.findById(
        clientId,
        { transaction }
    );

    if (!client) {
        throw new ApiError(
            404,
            "Client not found."
        );
    }

    if (client.status !== "ACTIVE") {
        throw new ApiError(
            400,
            "Cannot assign a shoot schedule to an inactive client."
        );
    }

    return client;
};

/* =========================================================
   VALIDATE EMPLOYEE
========================================================= */

const validateEmployee = async (
    employeeId,
    transaction
) => {
    if (!employeeId) {
        throw new ApiError(
            400,
            "Team member is required."
        );
    }

    const teamMember = await employee.findByPk(
        employeeId,
        { transaction }
    );

    if (!teamMember) {
        throw new ApiError(
            404,
            "Team member not found."
        );
    }

    return teamMember;
};

/* =========================================================
   VALIDATE SHOOT DATE AND TIME
========================================================= */

const validateShootDateTime = ({
    start_date,
    end_date,
    start_time,
    end_time,
}) => {
    if (
        !start_date ||
        !end_date ||
        !start_time ||
        !end_time
    ) {
        throw new ApiError(
            400,
            "Start date, end date, start time and end time are required."
        );
    }

    const isValidDate = (value) => {
        if (
            typeof value !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(value)
        ) {
            return false;
        }

        const date = new Date(`${value}T00:00:00.000Z`);

        return (
            !Number.isNaN(date.getTime()) &&
            date.toISOString().slice(0, 10) === value
        );
    };

    const isValidTime = (value) => {
        return (
            typeof value === "string" &&
            /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value)
        );
    };

    if (
        !isValidDate(start_date) ||
        !isValidDate(end_date)
    ) {
        throw new ApiError(
            400,
            "Please provide valid shoot dates in YYYY-MM-DD format."
        );
    }

    if (
        !isValidTime(start_time) ||
        !isValidTime(end_time)
    ) {
        throw new ApiError(
            400,
            "Please provide valid shoot times."
        );
    }

    if (end_date < start_date) {
        throw new ApiError(
            400,
            "End date cannot be before start date."
        );
    }

    const normalizeTime = (time) =>
        time.length === 5 ? `${time}:00` : time;

    // Same-day shoot must have a valid time range.
    if (
        start_date === end_date &&
        normalizeTime(end_time) <= normalizeTime(start_time)
    ) {
        throw new ApiError(
            400,
            "End time must be after start time."
        );
    }
};

/* =========================================================
   FIND SHOOT SCHEDULE BY UUID
========================================================= */

const findShootSchedule = async (
    uuid,
    transaction
) => {
    const shootSchedule =
        await adminShootScheduleRepository.findByUuid(
            uuid,
            { transaction }
        );

    if (!shootSchedule) {
        throw new ApiError(
            404,
            "Shoot schedule not found."
        );
    }

    return shootSchedule;
};

/* =========================================================
   GET COMPLETE SHOOT SCHEDULE DETAILS
========================================================= */

const getShootScheduleDetails = async (id) => {
    const shootSchedule =
        await adminShootScheduleRepository
            .getClientShootScheduleDetails(id);

    if (!shootSchedule) {
        throw new ApiError(
            404,
            "Shoot schedule not found."
        );
    }

    return shootSchedule;
};

/* =========================================================
   CREATE SHOOT SCHEDULE
   Admin creates a new shoot schedule.
========================================================= */

const createShootSchedule = async (
    payload,
    userId
) => {
    const transaction = await sequelize.transaction();

    try {
        // Validate client
        await validateClient(
            payload.client_id,
            transaction
        );

        // Validate team member
        await validateEmployee(
            payload.employee_id,
            transaction
        );

        // Validate date and time
        validateShootDateTime(payload);

        // Create schedule
        const shootSchedule =
            await adminShootScheduleRepository
                .createClientShootSchedule(
                    {
                        client_id: payload.client_id,

                        employee_id: payload.employee_id,

                        start_date: payload.start_date,

                        end_date: payload.end_date,

                        start_time: payload.start_time,

                        end_time: payload.end_time,

                        notes: payload.notes || null,

                        status: "pending",

                        cancellation_reason: null,

                        cancelled_at: null,

                        confirmed_at: null,

                        completed_at: null,

                        created_by: userId,

                        updated_by: userId,
                    },
                    transaction
                );

        await transaction.commit();

        // Get complete schedule details
        const createdSchedule =
            await getShootScheduleDetails(
                shootSchedule.id
            );

        // Notification and email after commit
        await executeShootScheduleSideEffects(
            [
                () =>
                    adminShootScheduleNotificationService
                        .notifyShootScheduleCreated(
                            shootSchedule.id
                        ),

                () =>
                    adminShootScheduleEmailService
                        .sendShootScheduleCreatedEmail(
                            createdSchedule
                        ),
            ],
            shootSchedule.id
        );

        return createdSchedule;

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

/* =========================================================
   UPDATE SHOOT SCHEDULE
   Admin can update schedule details.
========================================================= */

const updateShootSchedule = async (
    uuid,
    payload,
    userId
) => {
    const transaction = await sequelize.transaction();

    try {
        const shootSchedule =
            await findShootSchedule(
                uuid,
                transaction
            );

        // Do not edit completed or cancelled schedules
        if (
            ["completed", "cancelled"].includes(
                shootSchedule.status
            )
        ) {
            throw new ApiError(
                400,
                "Completed or cancelled shoot schedules cannot be updated."
            );
        }

        // Workflow fields cannot be updated directly
        const restrictedFields = [
            "status",
            "cancellation_reason",
            "cancelled_at",
            "confirmed_at",
            "completed_at",
            "created_by",
            "updated_by",
            "id",
            "uuid",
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
                `Cannot update ${restrictedField} directly. Use the appropriate shoot workflow action.`
            );
        }

        // Validate changed client
        if (payload.client_id !== undefined) {
            await validateClient(
                payload.client_id,
                transaction
            );
        }

        // Validate changed employee
        if (payload.employee_id !== undefined) {
            await validateEmployee(
                payload.employee_id,
                transaction
            );
        }

        // Merge existing and updated date/time values
        const dateTime = {
            start_date:
                payload.start_date ??
                shootSchedule.start_date,

            end_date:
                payload.end_date ??
                shootSchedule.end_date,

            start_time:
                payload.start_time ??
                shootSchedule.start_time,

            end_time:
                payload.end_time ??
                shootSchedule.end_time,
        };

        validateShootDateTime(dateTime);

        // Only allow editable fields
        const allowedFields = [
            "client_id",
            "employee_id",
            "start_date",
            "end_date",
            "start_time",
            "end_time",
            "notes",
        ];

        const updatePayload = {};

        for (const field of allowedFields) {
            if (payload[field] !== undefined) {
                updatePayload[field] = payload[field];
            }
        }

        await adminShootScheduleRepository
            .updateClientShootSchedule(
                shootSchedule,
                {
                    ...updatePayload,
                    updated_by: userId,
                },
                transaction
            );

        await transaction.commit();

        return await getShootScheduleDetails(
            shootSchedule.id
        );

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

/* =========================================================
   CONFIRM SHOOT SCHEDULE
   Client confirms shoot -> Admin notification + email
========================================================= */

const confirmShootSchedule = async (
    uuid,
    payload,
    userId
) => {
    const transaction = await sequelize.transaction();

    try {
        const shootSchedule =
            await findShootSchedule(
                uuid,
                transaction
            );

        if (
            !["pending", "delayed"].includes(
                shootSchedule.status
            )
        ) {
            throw new ApiError(
                400,
                "Only pending or delayed shoot schedules can be confirmed."
            );
        }

        await adminShootScheduleRepository
            .confirmClientShootSchedule(
                shootSchedule,
                userId,
                transaction
            );

        await transaction.commit();

        const confirmedSchedule =
            await getShootScheduleDetails(
                shootSchedule.id
            );

        await executeShootScheduleSideEffects(
            [
                () =>
                    adminShootScheduleNotificationService
                        .notifyShootScheduleConfirmed(
                            shootSchedule.id
                        ),

                () =>
                    adminShootScheduleEmailService
                        .sendShootScheduleConfirmedEmailToAdmin(
                            confirmedSchedule
                        ),
            ],
            shootSchedule.id
        );

        return confirmedSchedule;

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

/* =========================================================
   DELAY SHOOT SCHEDULE
   Client delays shoot -> Admin notification + email
========================================================= */

/* =========================================================
   DELAY SHOOT SCHEDULE
========================================================= */

const delayShootSchedule = async (
    uuid,
    payload,
    userId
) => {
    const transaction = await sequelize.transaction();

    try {
        const shootSchedule =
            await findShootSchedule(
                uuid,
                transaction
            );

        if (
            !["pending", "confirmed"].includes(
                shootSchedule.status
            )
        ) {
            throw new ApiError(
                400,
                "Only pending or confirmed shoot schedules can be delayed."
            );
        }

        validateShootDateTime(payload);

        await adminShootScheduleRepository
            .updateClientShootSchedule(
                shootSchedule,
                {
                    start_date: payload.start_date,
                    end_date: payload.end_date,
                    start_time: payload.start_time,
                    end_time: payload.end_time,
                    ...(payload.notes !== undefined
                        ? { notes: payload.notes }
                        : {}),
                },
                transaction
            );

        await adminShootScheduleRepository
            .delayClientShootSchedule(
                shootSchedule,
                userId,
                transaction
            );

        await transaction.commit();

        const delayedSchedule =
            await getShootScheduleDetails(
                shootSchedule.id
            );

        await executeShootScheduleSideEffects(
            [
                () =>
                    adminShootScheduleNotificationService
                        .notifyShootScheduleDelayed(
                            shootSchedule.id
                        ),

                () =>
                    adminShootScheduleEmailService
                        .sendShootScheduleDelayedEmailToAdmin(
                            delayedSchedule
                        ),
            ],
            shootSchedule.id
        );

        return delayedSchedule;

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

/* =========================================================
   COMPLETE SHOOT SCHEDULE
   Shoot completed -> Admin notification + email
========================================================= */

/* =========================================================
   COMPLETE SHOOT SCHEDULE
========================================================= */

const completeShootSchedule = async (
    uuid,
    payload,
    userId
) => {
    const transaction = await sequelize.transaction();

    try {
        const shootSchedule =
            await findShootSchedule(
                uuid,
                transaction
            );

        if (shootSchedule.status !== "confirmed") {
            throw new ApiError(
                400,
                "Only confirmed shoot schedules can be completed."
            );
        }

        await adminShootScheduleRepository
            .completeClientShootSchedule(
                shootSchedule,
                userId,
                transaction
            );

        await transaction.commit();

        const completedSchedule =
            await getShootScheduleDetails(
                shootSchedule.id
            );

        await executeShootScheduleSideEffects(
            [
                () =>
                    adminShootScheduleNotificationService
                        .notifyShootScheduleCompleted(
                            shootSchedule.id
                        ),

                () =>
                    adminShootScheduleEmailService
                        .sendShootScheduleCompletedEmailToAdmin(
                            completedSchedule
                        ),
            ],
            shootSchedule.id
        );

        return completedSchedule;

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

/* =========================================================
   CANCEL SHOOT SCHEDULE
   Client cancellation reason is mandatory.
   Admin notification + email.
========================================================= */

/* =========================================================
   CANCEL SHOOT SCHEDULE
========================================================= */

const cancelShootSchedule = async (
    uuid,
    payload,
    userId
) => {
    const transaction = await sequelize.transaction();

    try {
        const cancellationReason =
            payload?.cancellation_reason?.trim();

        if (!cancellationReason) {
            throw new ApiError(
                400,
                "Cancellation reason is required."
            );
        }

        const shootSchedule =
            await findShootSchedule(
                uuid,
                transaction
            );

        if (
            ["completed", "cancelled"].includes(
                shootSchedule.status
            )
        ) {
            throw new ApiError(
                400,
                "Completed or cancelled shoot schedules cannot be cancelled."
            );
        }

        await adminShootScheduleRepository
            .cancelClientShootSchedule(
                shootSchedule,
                cancellationReason,
                userId,
                transaction
            );

        await transaction.commit();

        const cancelledSchedule =
            await getShootScheduleDetails(
                shootSchedule.id
            );

        await executeShootScheduleSideEffects(
            [
                () =>
                    adminShootScheduleNotificationService
                        .notifyShootScheduleCancelled(
                            shootSchedule.id
                        ),

                () =>
                    adminShootScheduleEmailService
                        .sendShootScheduleCancelledEmailToAdmin(
                            cancelledSchedule
                        ),
            ],
            shootSchedule.id
        );

        return cancelledSchedule;

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};
/* =========================================================
   GET SINGLE SHOOT SCHEDULE
========================================================= */

const getShootSchedule = async (uuid) => {
    const shootSchedule =
        await findShootSchedule(uuid);

    return await getShootScheduleDetails(
        shootSchedule.id
    );
};

/* =========================================================
   GET SHOOT SCHEDULE LIST
========================================================= */

const getShootSchedules = async (query = {}) => {
    return await adminShootScheduleRepository
        .getClientShootSchedules(query);
};

/* =========================================================
   GET SHOOT SCHEDULE STATISTICS
========================================================= */

const getShootScheduleStats = async (query = {}) => {
    return await adminShootScheduleRepository
        .getClientShootScheduleStats(query);
};

/* =========================================================
   GET UPCOMING SHOOT SCHEDULES
========================================================= */

const getUpcomingShootSchedules = async (
    currentDate
) => {
    return await adminShootScheduleRepository
        .getUpcomingClientShootSchedules(
            currentDate
        );
};

/* =========================================================
   GET OVERDUE SHOOT SCHEDULES
========================================================= */

const getOverdueShootSchedules = async (
    currentDate
) => {
    return await adminShootScheduleRepository
        .getOverdueClientShootSchedules(
            currentDate
        );
};

/* =========================================================
   DELETE SHOOT SCHEDULE
   Admin can delete pending schedules only.
========================================================= */

const deleteShootSchedule = async (uuid) => {
    const transaction = await sequelize.transaction();

    try {
        const shootSchedule =
            await findShootSchedule(
                uuid,
                transaction
            );

        if (shootSchedule.status !== "pending") {
            throw new ApiError(
                400,
                "Only pending shoot schedules can be deleted."
            );
        }

        await adminShootScheduleRepository
            .deleteClientShootSchedule(
                shootSchedule,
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
   EXPORTS
========================================================= */

module.exports = {
    // CRUD
    createShootSchedule,
    updateShootSchedule,
    getShootSchedule,
    getShootSchedules,
    deleteShootSchedule,

    // Workflow
    confirmShootSchedule,
    delayShootSchedule,
    completeShootSchedule,
    cancelShootSchedule,

    // Statistics
    getShootScheduleStats,

    // Upcoming and overdue
    getUpcomingShootSchedules,
    getOverdueShootSchedules,
};