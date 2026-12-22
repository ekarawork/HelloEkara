
"use strict";

const { Op, fn, col } = require("sequelize");

const {
    employee,
    employee_attendance,
    employee_attendance_session,
    employee_leave,
} = require("../../database/models");

/* =========================================================
   COMMON ATTRIBUTES
========================================================= */

const EMPLOYEE_ATTRIBUTES = [
    "id",
    "uuid",
    "user_id",
    "first_name",
    "last_name",
    "email",
    "employee_code",
    "department",
    "designation",
    "status",
];

const ATTENDANCE_ATTRIBUTES = [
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
];

const SESSION_ATTRIBUTES = [
    "id",
    "uuid",
    "attendance_id",
    "check_in_at",
    "check_out_at",
    "working_seconds",
    "createdAt",
    "updatedAt",
];

/* =========================================================
   EMPLOYEES
========================================================= */

/**
 * Get active employees for attendance calculations.
 *
 * Soft-deleted employees are excluded automatically
 * when employee model uses paranoid mode.
 */
const getAllEmployees = async ({
    search = "",
    department,
    designation,
    transaction = null,
} = {}) => {
    const where = {
        status: "ACTIVE",
    };

    if (search) {
        where[Op.or] = [
            { first_name: { [Op.like]: `%${search}%` } },
            { last_name: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } },
            { employee_code: { [Op.like]: `%${search}%` } },
        ];
    }

    if (department) {
        where.department = department;
    }

    if (designation) {
        where.designation = designation;
    }

    return await employee.findAll({
        where,
        attributes: EMPLOYEE_ATTRIBUTES,
        order: [
            ["first_name", "ASC"],
            ["id", "ASC"],
        ],
        transaction,
    });
};

/**
 * Find one active employee by UUID.
 */
const getEmployeeByUuid = async (
    uuid,
    transaction = null
) => {
    return await employee.findOne({
        where: {
            uuid,
            status: "ACTIVE",
        },
        attributes: EMPLOYEE_ATTRIBUTES,
        transaction,
    });
};

/* =========================================================
   ATTENDANCE BY DATE
========================================================= */

/**
 * Get all attendance records for a particular date.
 */
const getAttendanceByDate = async ({
    attendance_date,
    employee_id,
    transaction = null,
} = {}) => {
    const where = {};

    if (attendance_date) {
        where.attendance_date = attendance_date;
    }

    if (employee_id) {
        where.employee_id = employee_id;
    }

    return await employee_attendance.findAll({
        where,
        attributes: ATTENDANCE_ATTRIBUTES,

        include: [
            {
                model: employee,
                as: "employee",
                attributes: EMPLOYEE_ATTRIBUTES,
                required: true,
                where: {
                    status: "ACTIVE",
                },
            },
            {
                model: employee_attendance_session,
                as: "sessions",
                attributes: SESSION_ATTRIBUTES,
                required: false,
                separate: true,
                order: [
                    ["check_in_at", "ASC"],
                    ["id", "ASC"],
                ],
            },
        ],

        order: [
            ["first_check_in_at", "ASC"],
            ["id", "ASC"],
        ],

        transaction,
    });
};

/* =========================================================
   ATTENDANCE LIST
========================================================= */

/**
 * Admin attendance list with:
 * - Date filter
 * - Employee filter
 * - Search
 * - Department filter
 * - Pagination
 *
 * Status filtering is applied to stored attendance status.
 * ABSENT is calculated separately by service.
 */
const getAttendanceList = async ({
    attendance_date,
    start_date,
    end_date,
    employee_id,
    status,
    search = "",
    department,
    page = 1,
    limit = 10,
    transaction = null,
}) => {
    const where = {};

    if (attendance_date) {
        where.attendance_date = attendance_date;
    } else if (start_date && end_date) {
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

    if (employee_id) {
        where.employee_id = employee_id;
    }

    if (status) {
        where.status = status;
    }

    const employeeWhere = {
        status: "ACTIVE",
    };

    if (department) {
        employeeWhere.department = department;
    }

    if (search) {
        employeeWhere[Op.or] = [
            { first_name: { [Op.like]: `%${search}%` } },
            { last_name: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } },
            { employee_code: { [Op.like]: `%${search}%` } },
        ];
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.max(1, Math.min(100, Number(limit) || 10));
    const offset = (safePage - 1) * safeLimit;

    const result = await employee_attendance.findAndCountAll({
        where,

        attributes: ATTENDANCE_ATTRIBUTES,

        include: [
            {
                model: employee,
                as: "employee",
                attributes: EMPLOYEE_ATTRIBUTES,
                required: true,
                where: employeeWhere,
            },
            {
                model: employee_attendance_session,
                as: "sessions",
                attributes: SESSION_ATTRIBUTES,
                required: false,
                separate: true,
                order: [
                    ["check_in_at", "ASC"],
                    ["id", "ASC"],
                ],
            },
        ],

        distinct: true,

        order: [
            ["attendance_date", "DESC"],
            ["id", "DESC"],
        ],

        limit: safeLimit,
        offset,

        transaction,
    });

    return {
        ...result,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(result.count / safeLimit),
    };
};

/* =========================================================
   EMPLOYEE ATTENDANCE DETAILS
========================================================= */

/**
 * Get attendance details by attendance UUID.
 */

/**
 * Get attendance details by attendance UUID.
 * Supports both UUID string and object parameters.
 */
const getAttendanceDetails = async (
    params,
    transaction = null
) => {
    const uuid =
        typeof params === "string"
            ? params
            : params?.uuid;

    const dbTransaction =
        typeof params === "object" && params !== null
            ? params.transaction || transaction
            : transaction;

    if (!uuid || typeof uuid !== "string") {
        throw new Error("Valid attendance UUID is required.");
    }

    return await employee_attendance.findOne({
        where: {
            uuid,
        },

        attributes: ATTENDANCE_ATTRIBUTES,

        include: [
            {
                model: employee,
                as: "employee",
                attributes: EMPLOYEE_ATTRIBUTES,
                required: true,
                where: {
                    status: "ACTIVE",
                },
            },
            {
                model: employee_attendance_session,
                as: "sessions",
                attributes: SESSION_ATTRIBUTES,
                required: false,
                separate: true,
                order: [
                    ["check_in_at", "ASC"],
                    ["id", "ASC"],
                ],
            },
        ],

        transaction: dbTransaction,
    });
};


/**
 * Get employee attendance for a particular date.
 */
const getEmployeeAttendanceDetails = async ({
    employee_id,
    attendance_date,
    transaction = null,
}) => {
    return await employee_attendance.findOne({
        where: {
            employee_id,
            attendance_date,
        },

        attributes: ATTENDANCE_ATTRIBUTES,

        include: [
            {
                model: employee,
                as: "employee",
                attributes: EMPLOYEE_ATTRIBUTES,
                required: true,
            },
            {
                model: employee_attendance_session,
                as: "sessions",
                attributes: SESSION_ATTRIBUTES,
                required: false,
                separate: true,
                order: [
                    ["check_in_at", "ASC"],
                    ["id", "ASC"],
                ],
            },
        ],

        transaction,
    });
};

/* =========================================================
   APPROVED EMPLOYEE LEAVES
========================================================= */

/**
 * Get approved employee leaves overlapping a date range.
 *
 * Supports:
 * - All employees
 * - Single employee
 * - Multiple employees
 *
 * Only APPROVED leaves are returned.
 */

const getApprovedLeavesForAttendance = async ({
    start_date,
    end_date,
    employee_id,
    employee_ids,
    transaction = null,
}) => {

    const where = {
        status: "APPROVED",

        // Leave overlaps the requested attendance range.
        start_date: {
            [Op.lte]: end_date,
        },

        end_date: {
            [Op.gte]: start_date,
        },
    };

    if (employee_id) {
        where.employee_id = employee_id;
    } else if (
        Array.isArray(employee_ids) &&
        employee_ids.length > 0
    ) {
        where.employee_id = {
            [Op.in]: employee_ids,
        };
    }

    return await employee_leave.findAll({
        where,

        attributes: [
            "id",
            "uuid",
            "employee_id",
            "leave_type",
            "duration_type",
            "start_date",
            "end_date",
            "half_day_session",
            "start_time",
            "end_time",
            "hours",
            "total_days",
            "status",
            "approved_at",
        ],

        order: [
            ["start_date", "ASC"],
            ["id", "ASC"],
        ],

        transaction,
    });
};

/* =========================================================
   ATTENDANCE HISTORY
========================================================= */

/**
 * Get attendance history for all employees
 * or one selected employee.
 */
const getAttendanceHistory = async ({
    employee_id,
    start_date,
    end_date,
    status,
    search = "",
    department,
    page = 1,
    limit = 10,
    transaction = null,
}) => {
    const where = {};

    if (employee_id) {
        where.employee_id = employee_id;
    }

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

    if (status) {
        where.status = status;
    }

    const employeeWhere = {
        status: "ACTIVE",
    };

    if (department) {
        employeeWhere.department = department;
    }

    if (search) {
        employeeWhere[Op.or] = [
            { first_name: { [Op.like]: `%${search}%` } },
            { last_name: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } },
            { employee_code: { [Op.like]: `%${search}%` } },
        ];
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.max(1, Math.min(100, Number(limit) || 10));

    const result = await employee_attendance.findAndCountAll({
        where,

        attributes: ATTENDANCE_ATTRIBUTES,

        include: [
            {
                model: employee,
                as: "employee",
                attributes: EMPLOYEE_ATTRIBUTES,
                required: true,
                where: employeeWhere,
            },
            {
                model: employee_attendance_session,
                as: "sessions",
                attributes: SESSION_ATTRIBUTES,
                required: false,
                separate: true,
                order: [
                    ["check_in_at", "ASC"],
                    ["id", "ASC"],
                ],
            },
        ],

        distinct: true,

        order: [
            ["attendance_date", "DESC"],
            ["id", "DESC"],
        ],

        limit: safeLimit,
        offset: (safePage - 1) * safeLimit,

        transaction,
    });

    return {
        ...result,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(result.count / safeLimit),
    };
};

/* =========================================================
   ATTENDANCE EXPORT
========================================================= */

/**
 * Fetch complete attendance records for Excel export.
 * Includes employee details and all attendance sessions.
 */
const getAttendanceForExport = async ({
    start_date,
    end_date,
    employee_ids = [],
    department,
    transaction = null,
}) => {
    const where = {
        attendance_date: {
            [Op.between]: [start_date, end_date],
        },
    };

    if (Array.isArray(employee_ids) && employee_ids.length > 0) {
        where.employee_id = {
            [Op.in]: employee_ids,
        };
    }

    const employeeWhere = {
        status: "ACTIVE",
    };

    if (department) {
        employeeWhere.department = department;
    }

    return await employee_attendance.findAll({
        where,

        attributes: ATTENDANCE_ATTRIBUTES,

        include: [
            {
                model: employee,
                as: "employee",
                attributes: EMPLOYEE_ATTRIBUTES,
                required: true,
                where: employeeWhere,
            },
            {
                model: employee_attendance_session,
                as: "sessions",
                attributes: SESSION_ATTRIBUTES,
                required: false,
                separate: true,
                order: [
                    ["check_in_at", "ASC"],
                    ["id", "ASC"],
                ],
            },
        ],

        order: [
            ["attendance_date", "ASC"],
            ["employee_id", "ASC"],
            ["id", "ASC"],
        ],

        transaction,
    });
};

/* =========================================================
   CALENDAR ATTENDANCE
========================================================= */

/**
 * Get attendance records between calendar dates.
 */
const getAttendanceCalendar = async ({
    start_date,
    end_date,
    employee_id,
    department,
    transaction = null,
}) => {
    const where = {
        attendance_date: {
            [Op.between]: [start_date, end_date],
        },
    };

    if (employee_id) {
        where.employee_id = employee_id;
    }

    const employeeWhere = {
        status: "ACTIVE",
    };

    if (department) {
        employeeWhere.department = department;
    }

    return await employee_attendance.findAll({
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
        ],

        include: [
            {
                model: employee,
                as: "employee",
                attributes: EMPLOYEE_ATTRIBUTES,
                required: true,
                where: employeeWhere,
            },
        ],

        order: [
            ["attendance_date", "ASC"],
            ["id", "ASC"],
        ],

        transaction,
    });
};

/* =========================================================
   ATTENDANCE STATISTICS
========================================================= */

/**
 * Get recorded attendance statistics.
 *
 * Absent employee count must be calculated by service
 * using active employees and applicable working days.
 */
const getAttendanceStats = async ({
    attendance_date,
    start_date,
    end_date,
    transaction = null,
}) => {
    const where = {};

    if (attendance_date) {
        where.attendance_date = attendance_date;
    } else if (start_date && end_date) {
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

    const [totalEmployees, attendanceStats, workingEmployees] =
        await Promise.all([
            employee.count({
                where: {
                    status: "ACTIVE",
                },
                transaction,
            }),

            employee_attendance.findAll({
                where,

                attributes: [
                    "status",
                    [fn("COUNT", col("id")), "total"],
                    [
                        fn("SUM", col("total_working_seconds")),
                        "total_working_seconds",
                    ],
                ],

                group: ["status"],
                raw: true,
                transaction,
            }),

            employee_attendance.count({
                where: {
                    ...where,
                    status: "WORKING",
                },
                transaction,
            }),
        ]);

    const completed = attendanceStats.find(
        (item) => item.status === "COMPLETED"
    );

    const working = attendanceStats.find(
        (item) => item.status === "WORKING"
    );

    const totalPresent = attendanceStats.reduce(
        (sum, item) => sum + Number(item.total || 0),
        0
    );

    const totalWorkingSeconds = attendanceStats.reduce(
        (sum, item) =>
            sum + Number(item.total_working_seconds || 0),
        0
    );

    return {
        totalEmployees,
        totalPresent,
        totalWorking: Number(working?.total || 0),
        totalCompleted: Number(completed?.total || 0),
        totalWorkingSeconds,
    };
};

/* =========================================================
   ATTENDANCE SESSIONS
========================================================= */

/**
 * Get sessions for an attendance record.
 */
const getAttendanceSessions = async ({
    attendance_id,
    transaction = null,
}) => {
    return await employee_attendance_session.findAll({
        where: {
            attendance_id,
        },

        attributes: SESSION_ATTRIBUTES,

        order: [
            ["check_in_at", "ASC"],
            ["id", "ASC"],
        ],

        transaction,
    });
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getAllEmployees,
    getEmployeeByUuid,

    getAttendanceByDate,
    getAttendanceList,

    getAttendanceDetails,
    getEmployeeAttendanceDetails,

    getAttendanceHistory,
    getAttendanceForExport,
    getAttendanceCalendar,

    getAttendanceStats,
    getAttendanceSessions,

    getApprovedLeavesForAttendance,
};