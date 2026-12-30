
"use strict";

const { Op } = require("sequelize");

const {
    employeeLeaveRepository,
} = require("../../repositories/index");

const {
    sequelize,
    employee,
    employee_leave,
} = require("../../database/models");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

const employeeLeaveNotificationService = require(
    "./employeeLeaveNotification.service"
);

const employeeLeaveEmailService = require(
    "./employeeLeaveEmail.service"
);

const ALLOWED_LEAVE_TYPES = [
    "CASUAL",
    "SICK",
    "EARNED",
    "UNPAID",
    "EMERGENCY",
    "OTHER",
];

const ALLOWED_DURATION_TYPES = [
    "FULL_DAY",
    "HALF_DAY",
    "HOURLY",
];

const ALLOWED_STATUSES = [
    "PENDING",
    "APPROVED",
    "REJECTED",
    "CANCELLED",
];

const ALLOWED_HALF_DAY_SESSIONS = [
    "FIRST_HALF",
    "SECOND_HALF",
];

const ALLOWED_HOURLY_DURATIONS = [1, 2];

const OVERLAP_CHECK_STATUSES = [
    "PENDING",
    "APPROVED",
];

const executeLeaveSideEffects = async (
    actions,
    leaveId
) => {
    const results = await Promise.allSettled(
        actions.map((action) => action())
    );

    results.forEach((result) => {
        if (result.status === "rejected") {
            logger.error(
                `Employee Leave side effect failed for leave ${leaveId}:`,
                result.reason
            );
        }
    });
};

// Validate date in YYYY-MM-DD format
const validateLeaveDate = (dateValue, fieldName = "Date") => {
    if (
        typeof dateValue !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(dateValue)
    ) {
        throw new ApiError(
            400,
            `${fieldName} must be in YYYY-MM-DD format.`
        );
    }

    const [year, month, day] = dateValue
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
            `Invalid ${fieldName.toLowerCase()}.`
        );
    }

    return dateValue;
};

// Validate leave type
const validateLeaveType = (leaveType) => {
    if (!ALLOWED_LEAVE_TYPES.includes(leaveType)) {
        throw new ApiError(
            400,
            "Invalid leave type."
        );
    }
};

// Validate duration type
const validateDurationType = (durationType) => {
    if (!ALLOWED_DURATION_TYPES.includes(durationType)) {
        throw new ApiError(
            400,
            "Duration must be FULL_DAY, HALF_DAY or HOURLY."
        );
    }
};

// Validate time in HH:mm or HH:mm:ss format
const validateLeaveTime = (time, fieldName) => {
    if (
        typeof time !== "string" ||
        !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(time)
    ) {
        throw new ApiError(
            400,
            `${fieldName} must be a valid time in HH:mm format.`
        );
    }

    return time.length === 5
        ? `${time}:00`
        : time;
};

// Convert HH:mm:ss to minutes
const timeToMinutes = (time) => {
    const [hours, minutes] = time
        .split(":")
        .map(Number);

    return hours * 60 + minutes;
};

// Convert minutes to HH:mm:ss
const minutesToTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return [
        String(hours).padStart(2, "0"),
        String(remainingMinutes).padStart(2, "0"),
        "00",
    ].join(":");
};

// Validate reason
const validateReason = (reason) => {
    if (
        typeof reason !== "string" ||
        !reason.trim()
    ) {
        throw new ApiError(
            400,
            "Leave reason is required."
        );
    }

    if (reason.trim().length > 5000) {
        throw new ApiError(
            400,
            "Leave reason cannot exceed 5000 characters."
        );
    }

    return reason.trim();
};

// Validate date range
const validateDateRange = (startDate, endDate) => {
    validateLeaveDate(startDate, "Start date");
    validateLeaveDate(endDate, "End date");

    if (startDate > endDate) {
        throw new ApiError(
            400,
            "Start date cannot be greater than end date."
        );
    }
};

// Calculate inclusive full leave days
const calculateTotalDays = (startDate, endDate) => {
    const start = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${endDate}T00:00:00Z`);

    const difference =
        (end.getTime() - start.getTime()) /
        (1000 * 60 * 60 * 24);

    return difference + 1;
};

/* =========================================================
   EMPLOYEE VALIDATION
========================================================= */

/**
 * Find active employee using authenticated user ID.
 *
 * Employee user_id must match authenticated user ID.
 */
const validateEmployee = async (
    userId,
    transaction = null
) => {
    if (
        !userId ||
        !Number.isInteger(Number(userId)) ||
        Number(userId) <= 0
    ) {
        throw new ApiError(
            400,
            "A valid authenticated employee is required."
        );
    }

    const employeeRecord = await employee.findOne({
        where: {
            user_id: userId,
            status: "ACTIVE",
        },
        transaction,
    });

    if (!employeeRecord) {
        throw new ApiError(
            404,
            "Active employee not found."
        );
    }

    return employeeRecord;
};

/* =========================================================
   DURATION VALIDATION
========================================================= */

/**
 * Build validated leave duration fields.
 *
 * FULL_DAY:
 * - Multiple dates allowed.
 *
 * HALF_DAY:
 * - Same start and end date.
 * - FIRST_HALF or SECOND_HALF required.
 *
 * HOURLY:
 * - Same date.
 * - Only 1 or 2 hours.
 * - End time is calculated by backend.
 */
const buildDurationPayload = (payload) => {
    const durationType = payload.duration_type;

    validateDurationType(durationType);

    const durationPayload = {
        duration_type: durationType,
        half_day_session: null,
        start_time: null,
        end_time: null,
        hours: null,
        total_days: 0,
    };

    if (durationType === "FULL_DAY") {
        durationPayload.total_days = calculateTotalDays(
            payload.start_date,
            payload.end_date
        );

        return durationPayload;
    }

    // Half-day leave
    if (durationType === "HALF_DAY") {
        if (payload.start_date !== payload.end_date) {
            throw new ApiError(
                400,
                "Half-day leave must have the same start and end date."
            );
        }

        if (
            !ALLOWED_HALF_DAY_SESSIONS.includes(
                payload.half_day_session
            )
        ) {
            throw new ApiError(
                400,
                "Select FIRST_HALF or SECOND_HALF for half-day leave."
            );
        }

        durationPayload.half_day_session =
            payload.half_day_session;

        durationPayload.total_days = 0.5;

        return durationPayload;
    }

    // Hourly leave
    if (durationType === "HOURLY") {
        if (payload.start_date !== payload.end_date) {
            throw new ApiError(
                400,
                "Hourly leave must have the same start and end date."
            );
        }

        const hours = Number(payload.hours);

        if (!ALLOWED_HOURLY_DURATIONS.includes(hours)) {
            throw new ApiError(
                400,
                "Hourly leave must be either 1 hour or 2 hours."
            );
        }

        const startTime = validateLeaveTime(
            payload.start_time,
            "Start time"
        );

        const startMinutes = timeToMinutes(startTime);

        const endMinutes =
            startMinutes + hours * 60;

        if (endMinutes > 24 * 60) {
            throw new ApiError(
                400,
                "Hourly leave cannot extend beyond midnight."
            );
        }

        durationPayload.start_time = startTime;

        durationPayload.end_time =
            minutesToTime(endMinutes);

        durationPayload.hours = hours;

        return durationPayload;
    }

    return durationPayload;
};

/* =========================================================
   OVERLAPPING LEAVE VALIDATION
========================================================= */

/**
 * Prevent conflicting PENDING or APPROVED leave requests.
 *
 * Two hourly requests can coexist if their time ranges
 * do not overlap.
 *
 * Full-day and half-day requests block the entire date
 * because working-hour/session boundaries are not yet
 * configured in the system.
 */
const validateLeaveOverlap = async ({
    employeeId,
    startDate,
    endDate,
    durationPayload,
    excludeLeaveId = null,
    transaction = null,
}) => {
    const where = {
        employee_id: employeeId,
        status: {
            [Op.in]: OVERLAP_CHECK_STATUSES,
        },

        start_date: {
            [Op.lte]: endDate,
        },

        end_date: {
            [Op.gte]: startDate,
        },
    };

    if (excludeLeaveId) {
        where.id = {
            [Op.ne]: excludeLeaveId,
        };
    }

    const existingLeaves = await employee_leave.findAll({
        where,

        attributes: [
            "id",
            "uuid",
            "duration_type",
            "start_date",
            "end_date",
            "half_day_session",
            "start_time",
            "end_time",
            "status",
        ],

        transaction,
    });

    for (const existingLeave of existingLeaves) {
        // Different dates can overlap only on hourly
        // requests when their actual time ranges differ.
        if (
            existingLeave.duration_type === "HOURLY" &&
            durationPayload.duration_type === "HOURLY" &&
            existingLeave.start_date === startDate &&
            existingLeave.end_date === endDate
        ) {
            const existingStart = timeToMinutes(
                existingLeave.start_time
            );

            const existingEnd = timeToMinutes(
                existingLeave.end_time
            );

            const requestedStart = timeToMinutes(
                durationPayload.start_time
            );

            const requestedEnd = timeToMinutes(
                durationPayload.end_time
            );

            const isOverlapping =
                requestedStart < existingEnd &&
                requestedEnd > existingStart;

            if (!isOverlapping) {
                continue;
            }
        }

        throw new ApiError(
            409,
            `Leave request conflicts with an existing ${existingLeave.status.toLowerCase()} leave request.`
        );
    }
};

/* =========================================================
   CREATE EMPLOYEE LEAVE

   Employee applies for leave.
   Notify and email admin after successful creation.
========================================================= */

const createEmployeeLeave = async (
    payload,
    userId
) => {
    const transaction = await sequelize.transaction();

    try {
        // Employee validation
        const employeeRecord = await validateEmployee(
            userId,
            transaction
        );

        // Validate leave type
        validateLeaveType(payload.leave_type);

        // Validate date range
        validateDateRange(
            payload.start_date,
            payload.end_date
        );

        // Validate reason
        const reason = validateReason(payload.reason);

        // Build duration data on backend
        const durationPayload = buildDurationPayload(
            payload
        );

        // Validate overlapping requests
        await validateLeaveOverlap({
            employeeId: employeeRecord.id,
            startDate: payload.start_date,
            endDate: payload.end_date,
            durationPayload,
            transaction,
        });

        // Only attachment path is accepted here.
        // Actual single-image upload validation belongs
        // to the upload middleware/controller.
        const attachment = payload.attachment || null;

        const createdLeave =
            await employeeLeaveRepository.createEmployeeLeave(
                {
                    employee_id: employeeRecord.id,

                    leave_type: payload.leave_type,

                    start_date: payload.start_date,
                    end_date: payload.end_date,

                    ...durationPayload,

                    reason,
                    attachment,

                    // Employee cannot approve their own request
                    status: "PENDING",

                    approved_by: null,
                    approved_at: null,

                    rejected_by: null,
                    rejected_at: null,

                    admin_remarks: null,
                },
                transaction
            );

        await transaction.commit();

        // Fetch complete employee leave details
        const leave =
            await employeeLeaveRepository.getEmployeeLeaveByUuid({
                employee_id: employeeRecord.id,
                uuid: createdLeave.uuid,
            });

        // Notify and email admin after DB commit
        await executeLeaveSideEffects(
            [
                // In-app notification to admin
                () =>
                    employeeLeaveNotificationService
                        .notifyAdminNewLeaveRequest(
                            createdLeave.id
                        ),

                // Email to admin
                () =>
                    employeeLeaveEmailService
                        .sendLeaveAppliedEmailToAdmin(
                            leave
                        ),
            ],
            createdLeave.id
        );

        return leave;

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

const getEmployeeLeave = async (
    uuid,
    userId
) => {
    const employeeRecord = await validateEmployee(userId);

    const leave =
        await employeeLeaveRepository.getEmployeeLeaveByUuid({
            employee_id: employeeRecord.id,
            uuid,
        });

    if (!leave) {
        throw new ApiError(
            404,
            "Employee leave request not found."
        );
    }

    return leave;
};


const getEmployeeLeaves = async (
    query = {},
    userId
) => {
    const employeeRecord = await validateEmployee(userId);

    if (
        query.leave_type &&
        !ALLOWED_LEAVE_TYPES.includes(query.leave_type)
    ) {
        throw new ApiError(
            400,
            "Invalid leave type filter."
        );
    }

    if (
        query.duration_type &&
        !ALLOWED_DURATION_TYPES.includes(query.duration_type)
    ) {
        throw new ApiError(
            400,
            "Invalid leave duration filter."
        );
    }

    if (
        query.status &&
        !ALLOWED_STATUSES.includes(query.status)
    ) {
        throw new ApiError(
            400,
            "Invalid leave status filter."
        );
    }

    if (query.start_date) {
        validateLeaveDate(
            query.start_date,
            "Start date"
        );
    }

    if (query.end_date) {
        validateLeaveDate(
            query.end_date,
            "End date"
        );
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

    /* ========================= Pagination Validation ========================= */

    const page = Number(query.page ?? 1);
    const limit = Number(query.limit ?? 10);

    if (
        !Number.isInteger(page) ||
        page < 1
    ) {
        throw new ApiError(
            400,
            "Page must be a positive integer."
        );
    }

    if (
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 100
    ) {
        throw new ApiError(
            400,
            "Limit must be between 1 and 100."
        );
    }

    return await employeeLeaveRepository.getEmployeeLeaves({
        employee_id: employeeRecord.id,
        start_date: query.start_date,
        end_date: query.end_date,
        leave_type: query.leave_type,
        duration_type: query.duration_type,
        status: query.status,

        page,
        limit,
    });
};


const cancelEmployeeLeave = async (
    uuid,
    userId
) => {
    const employeeRecord = await validateEmployee(userId);

    const result =
        await employeeLeaveRepository.cancelEmployeeLeave({
            employee_id: employeeRecord.id,
            uuid,
        });

    if (result.outcome === "NOT_FOUND") {
        throw new ApiError(
            404,
            "Employee leave request not found."
        );
    }

    if (result.outcome === "INVALID_STATUS") {
        throw new ApiError(
            400,
            `Cannot cancel a leave request with ${result.currentStatus} status.`
        );
    }

    return result.leave;
};

const getAllEmployeeLeaves = async (query = {}) => {
    if (
        query.leave_type &&
        !ALLOWED_LEAVE_TYPES.includes(query.leave_type)
    ) {
        throw new ApiError(
            400,
            "Invalid leave type filter."
        );
    }

    if (
        query.duration_type &&
        !ALLOWED_DURATION_TYPES.includes(query.duration_type)
    ) {
        throw new ApiError(
            400,
            "Invalid leave duration filter."
        );
    }

    if (
        query.status &&
        !ALLOWED_STATUSES.includes(query.status)
    ) {
        throw new ApiError(
            400,
            "Invalid leave status filter."
        );
    }

    if (query.start_date) {
        validateLeaveDate(
            query.start_date,
            "Start date"
        );
    }

    if (query.end_date) {
        validateLeaveDate(
            query.end_date,
            "End date"
        );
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

    return await employeeLeaveRepository.getAllEmployeeLeaves({
        employee_id: query.employee_id,
        start_date: query.start_date,
        end_date: query.end_date,
        leave_type: query.leave_type,
        duration_type: query.duration_type,
        status: query.status,
    });
};

/* =========================================================
   ADMIN - GET EMPLOYEE LEAVE DASHBOARD STATISTICS
========================================================= */

const getEmployeeLeaveStats = async () => {
    return await employeeLeaveRepository.getEmployeeLeaveStats();
};

const getAdminEmployeeLeave = async (uuid) => {
    const leave =
        await employeeLeaveRepository.getAdminEmployeeLeaveByUuid({
            uuid,
        });

    if (!leave) {
        throw new ApiError(
            404,
            "Employee leave request not found."
        );
    }

    return leave;
};

const approveEmployeeLeave = async (
    uuid,
    payload,
    adminUserId
) => {
    const transaction = await sequelize.transaction();

    try {
        if (
            payload &&
            Object.prototype.hasOwnProperty.call(
                payload,
                "status"
            )
        ) {
            throw new ApiError(
                400,
                "Leave status cannot be updated directly."
            );
        }

        const leave =
            await employeeLeaveRepository.approveEmployeeLeave({
                uuid,
                approved_by: adminUserId,
                admin_remarks:
                    payload?.admin_remarks || null,
                transaction,
            });

        if (leave.outcome === "NOT_FOUND") {
            throw new ApiError(
                404,
                "Employee leave request not found."
            );
        }

        if (leave.outcome === "INVALID_STATUS") {
            throw new ApiError(
                400,
                `Cannot approve a leave request with ${leave.currentStatus} status.`
            );
        }

        await transaction.commit();

        // Fetch complete leave details after commit
        const approvedLeave =
            await employeeLeaveRepository.getAdminEmployeeLeaveByUuid({
                uuid,
            });

        // Notify and email employee
        await executeLeaveSideEffects(
            [
                // In-app notification to employee
                () =>
                    employeeLeaveNotificationService
                        .notifyEmployeeLeaveApproved(
                            leave.leave.id
                        ),

                // Email to employee
                () =>
                    employeeLeaveEmailService
                        .sendLeaveApprovedEmailToEmployee(
                            approvedLeave
                        ),
            ],
            leave.leave.id
        );

        return approvedLeave;

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

const rejectEmployeeLeave = async (
    uuid,
    payload,
    adminUserId
) => {
    const transaction = await sequelize.transaction();

    try {
        if (
            payload &&
            Object.prototype.hasOwnProperty.call(
                payload,
                "status"
            )
        ) {
            throw new ApiError(
                400,
                "Leave status cannot be updated directly."
            );
        }

        const adminRemarks = validateReason(
            payload?.admin_remarks
        );

        const leave =
            await employeeLeaveRepository.rejectEmployeeLeave({
                uuid,
                rejected_by: adminUserId,
                admin_remarks: adminRemarks,
                transaction,
            });

        if (leave.outcome === "NOT_FOUND") {
            throw new ApiError(
                404,
                "Employee leave request not found."
            );
        }

        if (leave.outcome === "INVALID_STATUS") {
            throw new ApiError(
                400,
                `Cannot reject a leave request with ${leave.currentStatus} status.`
            );
        }

        await transaction.commit();

        // Fetch complete leave details after commit
        const rejectedLeave =
            await employeeLeaveRepository.getAdminEmployeeLeaveByUuid({
                uuid,
            });

        // Notify and email employee
        await executeLeaveSideEffects(
            [
                () =>
                    employeeLeaveNotificationService
                        .notifyEmployeeLeaveRejected(
                            leave.leave.id
                        ),

                () =>
                    employeeLeaveEmailService
                        .sendLeaveRejectedEmailToEmployee(
                            rejectedLeave
                        ),
            ],
            leave.leave.id
        );

        return rejectedLeave;

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

module.exports = {
    // Employee
    createEmployeeLeave,
    getEmployeeLeave,
    getEmployeeLeaves,
    cancelEmployeeLeave,

    // Admin
    getAllEmployeeLeaves,
    getEmployeeLeaveStats,
    getAdminEmployeeLeave,
    approveEmployeeLeave,
    rejectEmployeeLeave,
};
