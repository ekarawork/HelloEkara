
"use strict";

const {
    employeeAttendanceRepository,
    employeeLeaveRepository,
} = require("../../repositories/index");

const {
    sequelize,
    employee,
} = require("../../database/models");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

/* =========================================================
   CONSTANTS
========================================================= */

const APP_TIMEZONE =
    process.env.APP_TIMEZONE || "Asia/Kolkata";

const ALLOWED_ATTENDANCE_STATUSES = [
    "WORKING",
    "COMPLETED",
    "LEAVE",
    "HALF_DAY_LEAVE",
    "PARTIAL_LEAVE",
    "WEEKLY_OFF",
    "ABSENT",
];

/* =========================================================
   DATE AND TIME HELPERS
========================================================= */

const getTodayDate = () => {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: APP_TIMEZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date());

    const values = {};

    parts.forEach((part) => {
        values[part.type] = part.value;
    });

    return `${values.year}-${values.month}-${values.day}`;
};

/**
 * Validate date in YYYY-MM-DD format.
 */
const validateAttendanceDate = (
    dateValue,
    fieldName = "Date"
) => {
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

/* =========================================================
   ATTENDANCE HISTORY HELPERS
========================================================= */

const getDateRange = (startDate, endDate) => {
    const dates = [];

    const current = new Date(`${startDate}T00:00:00.000Z`);
    const end = new Date(`${endDate}T00:00:00.000Z`);

    while (current <= end) {
        dates.push(current.toISOString().slice(0, 10));
        current.setUTCDate(current.getUTCDate() + 1);
    }

    return dates;
};

const isWeekend = (dateValue) => {
    const date = new Date(`${dateValue}T00:00:00.000Z`);
    const day = date.getUTCDay();

    return day === 0 || day === 6;
};

const toPlainObject = (record) => {
    return typeof record?.toJSON === "function"
        ? record.toJSON()
        : record;
};

/**
 * Calculate working seconds between check-in and check-out.
 */
const calculateWorkingSeconds = (
    checkInAt,
    checkOutAt
) => {
    const start = new Date(checkInAt).getTime();
    const end = new Date(checkOutAt).getTime();

    if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        end < start
    ) {
        throw new ApiError(
            400,
            "Invalid attendance session time."
        );
    }

    return Math.floor(
        (end - start) / 1000
    );
};

const calculateTotalWorkingSeconds = (sessions = []) => {
    return sessions.reduce(
        (total, session) => {
            return total + Number(
                session.working_seconds || 0
            );
        },
        0
    );
};

/* =========================================================
   EMPLOYEE VALIDATION
========================================================= */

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
   ATTENDANCE RESPONSE HELPERS
========================================================= */

const buildTodayAttendanceResponse = (attendance) => {
    if (!attendance) {
        return {
            status: "NOT_STARTED",
            attendance_date: getTodayDate(),
            attendance: null,
            total_working_seconds: 0,
            first_check_in_at: null,
            last_check_out_at: null,
            sessions: [],
        };
    }

    const attendanceData =
        typeof attendance.toJSON === "function"
            ? attendance.toJSON()
            : attendance;

    return {
        status: attendanceData.status,
        attendance_date: attendanceData.attendance_date,
        attendance: attendanceData,
        total_working_seconds: Number(
            attendanceData.total_working_seconds || 0
        ),
        first_check_in_at:
            attendanceData.first_check_in_at ?? null,
        last_check_out_at:
            attendanceData.last_check_out_at ?? null,
        sessions: attendanceData.sessions ?? [],
    };
};


/**
 * Fetch complete attendance details by UUID.
 */
const getAttendanceDetails = async ({
    employeeId,
    uuid,
    transaction = null,
}) => {
    return await employeeAttendanceRepository
        .getEmployeeAttendanceByUuid({
            employee_id: employeeId,
            uuid,
            transaction,
        });
};

/* =========================================================
   EMPLOYEE CHECK IN
========================================================= */

const checkInEmployee = async (userId) => {
    const transaction = await sequelize.transaction();

    try {
        const employeeRecord = await validateEmployee(
            userId,
            transaction
        );

        const now = new Date();
        const attendanceDate = getTodayDate();

        let attendance =
            await employeeAttendanceRepository
                .getEmployeeAttendanceByDate({
                    employee_id: employeeRecord.id,
                    attendance_date: attendanceDate,
                    transaction,
                    lock: true,
                });

        /* =========================
           Create Daily Attendance
        ========================= */

        if (!attendance) {
            attendance =
                await employeeAttendanceRepository
                    .createEmployeeAttendance(
                        {
                            employee_id: employeeRecord.id,
                            attendance_date: attendanceDate,
                            status: "WORKING",
                            total_working_seconds: 0,
                            first_check_in_at: now,
                            last_check_out_at: null,
                        },
                        transaction
                    );
        } else {
            /* =========================
               Check Active Session
            ========================= */

            const activeSession =
                await employeeAttendanceRepository
                    .getActiveAttendanceSession({
                        attendance_id: attendance.id,
                        transaction,
                        lock: true,
                    });

            if (activeSession) {
                throw new ApiError(
                    409,
                    "You are already checked in."
                );
            }

            /* =========================
               Reopen Daily Attendance
            ========================= */

            
await employeeAttendanceRepository
    .updateEmployeeAttendance({
        attendance_id: attendance.id,
        payload: {
            status: "WORKING",
        },
        transaction,
    });

        }

        /* =========================
           Create New Session
        ========================= */

        await employeeAttendanceRepository
            .createAttendanceSession(
                {
                    attendance_id: attendance.id,
                    check_in_at: now,
                    check_out_at: null,
                    working_seconds: 0,
                },
                transaction
            );

        await transaction.commit();

        return await getAttendanceDetails({
            employeeId: employeeRecord.id,
            uuid: attendance.uuid,
        });

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(
            "Employee attendance check-in failed:",
            error
        );

        throw error;
    }
};

/* =========================================================
   EMPLOYEE CHECK OUT
========================================================= */

const checkOutEmployee = async (userId) => {
    const transaction = await sequelize.transaction();

    try {
        const employeeRecord = await validateEmployee(
            userId,
            transaction
        );

        const attendanceDate = getTodayDate();

        const attendance =
            await employeeAttendanceRepository
                .getEmployeeAttendanceByDate({
                    employee_id: employeeRecord.id,
                    attendance_date: attendanceDate,
                    transaction,
                    lock: true,
                });

        if (!attendance) {
            throw new ApiError(
                404,
                "Today's attendance record not found. Please check in first."
            );
        }

        /* =========================
           Find Active Session
        ========================= */

        const activeSession =
            await employeeAttendanceRepository
                .getActiveAttendanceSession({
                    attendance_id: attendance.id,
                    transaction,
                    lock: true,
                });

        if (!activeSession) {
            throw new ApiError(
                400,
                "You are not currently checked in."
            );
        }

        const checkOutAt = new Date();

        /* =========================
           Calculate Session Time
        ========================= */

        const workingSeconds = calculateWorkingSeconds(
            activeSession.check_in_at,
            checkOutAt
        );

        /* =========================
           Close Active Session
        ========================= */

        const checkoutResult =
            await employeeAttendanceRepository
                .checkoutAttendanceSession({
                    session_id: activeSession.id,
                    check_out_at: checkOutAt,
                    working_seconds: workingSeconds,
                    transaction,
                });

        if (
            checkoutResult.outcome !== "CHECKED_OUT"
        ) {
            throw new ApiError(
                409,
                "This attendance session has already been checked out."
            );
        }

        /* =========================
           Update Daily Summary
        ========================= */

        const previousTotal = Number(
            attendance.total_working_seconds || 0
        );

        const totalWorkingSeconds =
            previousTotal + workingSeconds;

        await employeeAttendanceRepository
            .updateEmployeeAttendance({
                attendance_id: attendance.id,
                payload: {
                    status: "COMPLETED",
                    total_working_seconds:
                        totalWorkingSeconds,
                    last_check_out_at: checkOutAt,
                },
                transaction,
            });

        await transaction.commit();

        return await getAttendanceDetails({
            employeeId: employeeRecord.id,
            uuid: attendance.uuid,
        });

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(
            "Employee attendance check-out failed:",
            error
        );

        throw error;
    }
};

/* =========================================================
   GET TODAY'S EMPLOYEE ATTENDANCE
========================================================= */

const getTodayEmployeeAttendance = async (userId) => {
    const employeeRecord = await validateEmployee(userId);

    const attendanceDate = getTodayDate();

    const attendance =
        await employeeAttendanceRepository
            .getEmployeeAttendanceByDate({
                employee_id: employeeRecord.id,
                attendance_date: attendanceDate,
            });

    return buildTodayAttendanceResponse(attendance);
};


/* =========================================================
   GET EMPLOYEE ATTENDANCE HISTORY
========================================================= */

const getEmployeeAttendanceHistory = async (
    query = {},
    userId
) => {
    const employeeRecord = await validateEmployee(userId);

    /* =========================
       Mandatory Date Validation
    ========================= */

    if (!query.start_date || !query.end_date) {
        throw new ApiError(
            400,
            "Start date and end date are required."
        );
    }

    validateAttendanceDate(
        query.start_date,
        "Start date"
    );

    validateAttendanceDate(
        query.end_date,
        "End date"
    );

    if (query.start_date > query.end_date) {
        throw new ApiError(
            400,
            "Start date cannot be greater than end date."
        );
    }

    if (
        query.status &&
        !ALLOWED_ATTENDANCE_STATUSES.includes(query.status)
    ) {
        throw new ApiError(
            400,
            "Invalid attendance status filter."
        );
    }

    /* =========================
       Pagination Validation
    ========================= */

    const limit = query.limit === undefined
        ? 30
        : Number(query.limit);

    const offset = query.offset === undefined
        ? 0
        : Number(query.offset);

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

    if (!Number.isInteger(offset) || offset < 0) {
        throw new ApiError(
            400,
            "Offset must be a valid non-negative number."
        );
    }

    /* =========================
       Fetch All Attendance Records
       Before Applying Pagination
    ========================= */

    const attendanceRecords = [];

    let attendanceOffset = 0;
    let attendanceCount = 0;

    do {
        const result =
            await employeeAttendanceRepository
                .getEmployeeAttendanceHistory({
                    employee_id: employeeRecord.id,
                    start_date: query.start_date,
                    end_date: query.end_date,
                    limit: 100,
                    offset: attendanceOffset,
                });

        attendanceCount = Number(result.count || 0);

        attendanceRecords.push(
            ...(result.rows || []).map(toPlainObject)
        );

        attendanceOffset += 100;

    } while (attendanceOffset < attendanceCount);

    /* =========================
       Fetch Approved Leaves
    ========================= */

    const approvedLeaves =
        await employeeLeaveRepository
            .getApprovedEmployeeLeavesForAttendance({
                employee_id: employeeRecord.id,
                start_date: query.start_date,
                end_date: query.end_date,
            });

    const leaveRecords = approvedLeaves.map(toPlainObject);

    /* =========================
       Attendance Map
    ========================= */

    const attendanceMap = new Map();

    attendanceRecords.forEach((record) => {
        attendanceMap.set(
            String(record.attendance_date),
            record
        );
    });

    /* =========================
       Generate Date-wise Records
    ========================= */

    const dates = getDateRange(
        query.start_date,
        query.end_date
    );

    const mergedRecords = dates.map((date) => {
        const attendanceRecord =
            attendanceMap.get(date) || null;

        const dayLeaves = leaveRecords.filter(
            (leave) => {
                return (
                    String(leave.start_date) <= date &&
                    String(leave.end_date) >= date
                );
            }
        );

        let status = "ABSENT";

        if (attendanceRecord) {
            status = attendanceRecord.status;
        } else if (dayLeaves.length > 0) {
            const hasFullDayLeave = dayLeaves.some(
                (leave) =>
                    leave.duration_type === "FULL_DAY"
            );

            const hasHalfDayLeave = dayLeaves.some(
                (leave) =>
                    leave.duration_type === "HALF_DAY"
            );

            if (hasFullDayLeave) {
                status = "LEAVE";
            } else if (hasHalfDayLeave) {
                status = "HALF_DAY_LEAVE";
            } else {
                status = "PARTIAL_LEAVE";
            }
        } else if (isWeekend(date)) {
            status = "WEEKLY_OFF";
        }

        return {
            ...(attendanceRecord || {}),

            attendance_date: date,
            status,

            attendance: attendanceRecord,

            leave: dayLeaves.length > 0
                ? dayLeaves
                : null,

            total_working_seconds: Number(
                attendanceRecord?.total_working_seconds || 0
            ),

            first_check_in_at:
                attendanceRecord?.first_check_in_at ?? null,

            last_check_out_at:
                attendanceRecord?.last_check_out_at ?? null,

            sessions:
                attendanceRecord?.sessions ?? [],
        };
    });

    /* =========================
       Status Filter
    ========================= */

    const filteredRecords = query.status
        ? mergedRecords.filter(
            (record) => record.status === query.status
        )
        : mergedRecords;

    /* =========================
       Sort Newest First
    ========================= */

    filteredRecords.sort(
        (a, b) =>
            b.attendance_date.localeCompare(
                a.attendance_date
            )
    );

    /* =========================
       Apply Pagination
    ========================= */

    const paginatedRecords = filteredRecords.slice(
        offset,
        offset + limit
    );

    return {
        count: filteredRecords.length,
        rows: paginatedRecords,
    };
};

/* =========================================================
   EXPORT EMPLOYEE ATTENDANCE
========================================================= */

/**
 * Get complete employee attendance and approved leave
 * records for a custom date range.
 *
 * No pagination is applied to the final export result.
 * Employee ownership is enforced using authenticated userId.
 */
const getEmployeeAttendanceExport = async (
    query = {},
    userId
) => {
    if (!query.start_date || !query.end_date) {
        throw new ApiError(
            400,
            "Start date and end date are required."
        );
    }

    validateAttendanceDate(
        query.start_date,
        "Start date"
    );

    validateAttendanceDate(
        query.end_date,
        "End date"
    );

    if (query.start_date > query.end_date) {
        throw new ApiError(
            400,
            "Start date cannot be greater than end date."
        );
    }

    // Fetch all records using the existing merged history logic.
    const exportRecords = [];

    let offset = 0;
    let totalCount = 0;

    do {
        const result = await getEmployeeAttendanceHistory(
            {
                start_date: query.start_date,
                end_date: query.end_date,
                limit: 100,
                offset,
            },
            userId
        );

        totalCount = Number(result.count || 0);

        exportRecords.push(
            ...(result.rows || [])
        );

        offset += 100;

    } while (offset < totalCount);

    return {
        start_date: query.start_date,
        end_date: query.end_date,
        count: exportRecords.length,
        rows: exportRecords,
    };
};

module.exports = {
    // Employee Attendance
    checkInEmployee,
    checkOutEmployee,
    getTodayEmployeeAttendance,
    getEmployeeAttendanceHistory,
    getEmployeeAttendanceExport,
};