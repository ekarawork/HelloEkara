
"use strict";

const { Op } = require("sequelize");

const {
    employee_attendance,
    employee_attendance_session,
    employee,
} = require("../../database/models");

/* =========================================================
   EMPLOYEE ATTENDANCE
========================================================= */

/**
 * Find employee attendance for a particular date.
 *
 * Each employee can have only one attendance record
 * per day.
 */
const getEmployeeAttendanceByDate = async ({
    employee_id,
    attendance_date,
    transaction = null,
    lock = false,
}) => {
    return await employee_attendance.findOne({
        where: {
            employee_id,
            attendance_date,
        },

        attributes: [
            "id",
            "uuid",
            "employee_id",
            "attendance_date",
            "status",
            "total_working_seconds",
            "first_check_in_at",
            "last_check_out_at",
            "createdAt",
            "updatedAt",
        ],

        include: [
            {
                model: employee_attendance_session,
                as: "sessions",
                attributes: [
                    "id",
                    "uuid",
                    "attendance_id",
                    "check_in_at",
                    "check_out_at",
                    "working_seconds",
                    "createdAt",
                    "updatedAt",
                ],
                required: false,
                separate: true,
                order: [
                    ["check_in_at", "ASC"],
                    ["id", "ASC"],
                ],
            },
        ],

        transaction,
        ...(lock && transaction
            ? { lock: transaction.LOCK.UPDATE }
            : {}),
    });
};

/* =========================================================
   CREATE EMPLOYEE DAILY ATTENDANCE
========================================================= */

/**
 * Create a daily attendance record.
 *
 * Default status should be WORKING.
 */
const createEmployeeAttendance = async (
    payload,
    transaction = null
) => {
    return await employee_attendance.create(payload, {
        transaction,
    });
};

/* =========================================================
   GET EMPLOYEE ATTENDANCE BY UUID
========================================================= */

/**
 * Find attendance details using UUID.
 *
 * Ownership is enforced using employee_id.
 */
const getEmployeeAttendanceByUuid = async ({
    employee_id,
    uuid,
    transaction = null,
}) => {
    return await employee_attendance.findOne({
        where: {
            employee_id,
            uuid,
        },

        attributes: [
            "id",
            "uuid",
            "employee_id",
            "attendance_date",
            "status",
            "total_working_seconds",
            "first_check_in_at",
            "last_check_out_at",
            "createdAt",
            "updatedAt",
        ],

        include: [
            {
                model: employee_attendance_session,
                as: "sessions",
                attributes: [
                    "id",
                    "uuid",
                    "attendance_id",
                    "check_in_at",
                    "check_out_at",
                    "working_seconds",
                    "createdAt",
                    "updatedAt",
                ],
                required: false,
                separate: true,
                order: [
                    ["check_in_at", "ASC"],
                    ["id", "ASC"],
                ],
            },
        ],

        order: [
            ["id", "DESC"],
        ],

        transaction,
    });
};

/* =========================================================
   UPDATE EMPLOYEE DAILY ATTENDANCE
========================================================= */

/**
 * Update daily attendance summary.
 *
 * Example:
 * - status
 * - total_working_seconds
 * - last_check_out_at
 */
const updateEmployeeAttendance = async ({
    attendance_id,
    payload,
    transaction = null,
}) => {
    const [updatedRows] = await employee_attendance.update(
        payload,
        {
            where: {
                id: attendance_id,
            },
            transaction,
        }
    );

    if (!updatedRows) {
        return null;
    }

    return await employee_attendance.findByPk(
        attendance_id,
        {
            transaction,
        }
    );
};

/* =========================================================
   EMPLOYEE ATTENDANCE SESSION
========================================================= */

/**
 * Get all sessions for an attendance record.
 */
const getAttendanceSessions = async ({
    attendance_id,
    transaction = null,
}) => {
    return await employee_attendance_session.findAll({
        where: {
            attendance_id,
        },

        attributes: [
            "id",
            "uuid",
            "attendance_id",
            "check_in_at",
            "check_out_at",
            "working_seconds",
            "createdAt",
            "updatedAt",
        ],

        order: [
            ["check_in_at", "ASC"],
            ["id", "ASC"],
        ],

        transaction,
    });
};

/* =========================================================
   GET ACTIVE ATTENDANCE SESSION
========================================================= */

/**
 * Find currently active session.
 *
 * Active session means check_out_at is NULL.
 */
const getActiveAttendanceSession = async ({
    attendance_id,
    transaction = null,
    lock = false,
}) => {
    return await employee_attendance_session.findOne({
        where: {
            attendance_id,
            check_out_at: null,
        },

        attributes: [
            "id",
            "uuid",
            "attendance_id",
            "check_in_at",
            "check_out_at",
            "working_seconds",
            "createdAt",
            "updatedAt",
        ],

        order: [
            ["check_in_at", "DESC"],
            ["id", "DESC"],
        ],

        transaction,
        ...(lock && transaction
            ? { lock: transaction.LOCK.UPDATE }
            : {}),
    });
};

/* =========================================================
   CREATE CHECK IN SESSION
========================================================= */

/**
 * Create a new check-in session.
 *
 * A new session is created every time an employee
 * checks in after completing the previous session.
 */
const createAttendanceSession = async (
    payload,
    transaction = null
) => {
    return await employee_attendance_session.create(
        payload,
        {
            transaction,
        }
    );
};

/* =========================================================
   UPDATE CHECK OUT SESSION
========================================================= */

/**
 * Update an active session when employee checks out.
 *
 * Only sessions without check_out_at can be updated.
 */
const checkoutAttendanceSession = async ({
    session_id,
    check_out_at,
    working_seconds,
    transaction = null,
}) => {
    const [updatedRows] = await employee_attendance_session.update(
        {
            check_out_at,
            working_seconds,
        },
        {
            where: {
                id: session_id,
                check_out_at: null,
            },
            transaction,
        }
    );

    if (!updatedRows) {
        return {
            outcome: "SESSION_NOT_ACTIVE",
            session: null,
        };
    }

    const session = await employee_attendance_session.findByPk(
        session_id,
        {
            attributes: [
                "id",
                "uuid",
                "attendance_id",
                "check_in_at",
                "check_out_at",
                "working_seconds",
                "createdAt",
                "updatedAt",
            ],
            transaction,
        }
    );

    return {
        outcome: "CHECKED_OUT",
        session,
    };
};

/* =========================================================
   GET EMPLOYEE ATTENDANCE HISTORY
========================================================= */

/**
 * Get attendance history belonging to an employee.
 *
 * Optional filters:
 * start_date, end_date, status
 */
const getEmployeeAttendanceHistory = async ({
    employee_id,
    start_date,
    end_date,
    status,
    limit,
    offset,
}) => {
    const where = {
        employee_id,
    };

    /* ========================= Date Filter ========================= */

    if (start_date && end_date) {
        where.attendance_date = {
            [Op.between]: [start_date, end_date],
        };
    } else if (start_date) {
        where.attendance_date = {
            [Op.gte]: start_date,
        };
    } else if (end_date) {
        where.attendance_date = {
            [Op.lte]: end_date,
        };
    }

    /* ========================= Status Filter ========================= */

    if (status) {
        where.status = status;
    }

    const queryOptions = {
        where,

        attributes: [
            "id",
            "uuid",
            "employee_id",
            "attendance_date",
            "status",
            "total_working_seconds",
            "first_check_in_at",
            "last_check_out_at",
            "createdAt",
            "updatedAt",
        ],

        include: [
            {
                model: employee_attendance_session,
                as: "sessions",
                attributes: [
                    "id",
                    "uuid",
                    "check_in_at",
                    "check_out_at",
                    "working_seconds",
                ],
                required: false,
                separate: true,
                order: [
                    ["check_in_at", "ASC"],
                ],
            },
        ],

        order: [
            ["attendance_date", "DESC"],
            ["id", "DESC"],
        ],
    };

    if (limit !== undefined) {
        queryOptions.limit = limit;
    }

    if (offset !== undefined) {
        queryOptions.offset = offset;
    }

    return await employee_attendance.findAndCountAll(
        queryOptions
    );
};

/* =========================================================
   GET EMPLOYEE ATTENDANCE DETAILS BY ID
========================================================= */

/**
 * Fetch attendance using primary key.
 *
 * Useful for internal service operations.
 */
const getEmployeeAttendanceDetails = async (
    attendance_id,
    transaction = null
) => {
    return await employee_attendance.findByPk(
        attendance_id,
        {
            attributes: [
                "id",
                "uuid",
                "employee_id",
                "attendance_date",
                "status",
                "total_working_seconds",
                "first_check_in_at",
                "last_check_out_at",
                "createdAt",
                "updatedAt",
            ],

            include: [
                {
                    model: employee_attendance_session,
                    as: "sessions",
                    attributes: [
                        "id",
                        "uuid",
                        "attendance_id",
                        "check_in_at",
                        "check_out_at",
                        "working_seconds",
                        "createdAt",
                        "updatedAt",
                    ],
                    required: false,
                    separate: true,
                    order: [
                        ["check_in_at", "ASC"],
                    ],
                },
                {
                    model: employee,
                    as: "employee",
                    attributes: [
                        "id",
                        "uuid",
                        "user_id",
                        "first_name",
                        "last_name",
                        "email",
                        "employee_code",
                        "department",
                        "designation",
                    ],
                    required: false,
                },
            ],

            transaction,
        }
    );
};

/* =========================================================
   EXPORT
========================================================= */

module.exports = {
    getEmployeeAttendanceByDate,
    createEmployeeAttendance,
    getEmployeeAttendanceByUuid,
    updateEmployeeAttendance,

    getAttendanceSessions,
    getActiveAttendanceSession,
    createAttendanceSession,
    checkoutAttendanceSession,

    getEmployeeAttendanceHistory,
    getEmployeeAttendanceDetails,
};
