
"use strict";

const { Op } = require("sequelize");

const {
    employee_leave,
    employee,
    user,
} = require("../../database/models");

/* =========================================================
   EMPLOYEE LEAVE
========================================================= */

const createEmployeeLeave = async (payload, transaction = null) => {
    return await employee_leave.create(payload, {
        transaction,
    });
};


/* =========================================================
   GET EMPLOYEE LEAVE REQUESTS
   WITH PAGINATION
========================================================= */

const getEmployeeLeaves = async ({
    employee_id,
    start_date,
    end_date,
    leave_type,
    duration_type,
    status,
    page = 1,
    limit = 10,
}) => {
    const where = {
        employee_id,
    };

    /* ========================= Date Filter ========================= */

    if (start_date && end_date) {
        where.start_date = {
            [Op.lte]: end_date,
        };

        where.end_date = {
            [Op.gte]: start_date,
        };
    } else if (start_date) {
        where.end_date = {
            [Op.gte]: start_date,
        };
    } else if (end_date) {
        where.start_date = {
            [Op.lte]: end_date,
        };
    }

    /* ========================= Other Filters ========================= */

    if (leave_type) {
        where.leave_type = leave_type;
    }

    if (duration_type) {
        where.duration_type = duration_type;
    }

    if (status) {
        where.status = status;
    }

    /* ========================= Pagination ========================= */

    const currentPage = Math.max(
        1,
        parseInt(page, 10) || 1
    );

    const pageLimit = Math.min(
        100,
        Math.max(1, parseInt(limit, 10) || 10)
    );

    const offset = (currentPage - 1) * pageLimit;

    /* ========================= Fetch Records ========================= */

    const result = await employee_leave.findAndCountAll({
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
            "reason",
            "attachment",
            "status",
            "admin_remarks",
            "approved_by",
            "approved_at",
            "rejected_by",
            "rejected_at",
            "createdAt",
            "updatedAt",
        ],

        order: [
            ["createdAt", "DESC"],
            ["id", "DESC"],
        ],

        limit: pageLimit,
        offset,
    });

    const total = result.count;

    return {
        rows: result.rows,

        pagination: {
            total,
            page: currentPage,
            limit: pageLimit,
            totalPages: Math.ceil(total / pageLimit),
        },
    };
};



/* =========================================================
   GET APPROVED LEAVES FOR ATTENDANCE
========================================================= */

const getApprovedEmployeeLeavesForAttendance = async ({
    employee_id,
    start_date,
    end_date,
    transaction = null,
}) => {
    const where = {
        employee_id,
        status: "APPROVED",
    };

    // Fetch leaves overlapping the requested date range.
    if (start_date && end_date) {
        where.start_date = {
            [Op.lte]: end_date,
        };

        where.end_date = {
            [Op.gte]: start_date,
        };
    } else if (start_date) {
        where.end_date = {
            [Op.gte]: start_date,
        };
    } else if (end_date) {
        where.start_date = {
            [Op.lte]: end_date,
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
   GET EMPLOYEE LEAVE DETAILS
========================================================= */

/**
 * Find a specific leave request by UUID.
 *
 * Ownership is enforced using employee_id.
 */
const getEmployeeLeaveByUuid = async ({
    employee_id,
    uuid,
}) => {
    return await employee_leave.findOne({
        where: {
            uuid,
            employee_id,
        },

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
            "reason",
            "attachment",
            "status",
            "admin_remarks",
            "approved_by",
            "approved_at",
            "rejected_by",
            "rejected_at",
            "createdAt",
            "updatedAt",
        ],

        include: [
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
                required: true,
            },
            {
                model: user,
                as: "approvedBy",
                attributes: [
                    "id",
                    "first_name",
                    "last_name",
                    "email",
                ],
                required: false,
            },
            {
                model: user,
                as: "rejectedBy",
                attributes: [
                    "id",
                    "first_name",
                    "last_name",
                    "email",
                ],
                required: false,
            },
        ],
    });
};

/* =========================================================
   CANCEL EMPLOYEE LEAVE REQUEST
========================================================= */

const cancelEmployeeLeave = async ({
    employee_id,
    uuid,
}) => {
    const leave = await employee_leave.findOne({
        where: {
            uuid,
            employee_id,
        },

        attributes: [
            "id",
            "uuid",
            "employee_id",
            "status",
        ],
    });

    if (!leave) {
        return {
            outcome: "NOT_FOUND",
        };
    }

    if (leave.status !== "PENDING") {
        return {
            outcome: "INVALID_STATUS",
            currentStatus: leave.status,
        };
    }

    const [updatedRows] = await employee_leave.update(
        {
            status: "CANCELLED",
        },
        {
            where: {
                id: leave.id,
                employee_id,
                status: "PENDING",
            },
        }
    );

    if (!updatedRows) {
        const latestLeave = await employee_leave.findOne({
            where: {
                id: leave.id,
                employee_id,
            },
            attributes: ["status"],
        });

        return {
            outcome: "INVALID_STATUS",
            currentStatus: latestLeave?.status || leave.status,
        };
    }

    const updatedLeave = await getEmployeeLeaveByUuid({
        employee_id,
        uuid,
    });

    return {
        outcome: "CANCELLED",
        leave: updatedLeave,
    };
};

/* =========================================================
   ADMIN - GET ALL EMPLOYEE LEAVES
========================================================= */

const getEmployeeLeaveStats = async () => {
    const [
        total,
        pending,
        approved,
        rejected,
        cancelled,
    ] = await Promise.all([
        employee_leave.count(),

        employee_leave.count({
            where: {
                status: "PENDING",
            },
        }),

        employee_leave.count({
            where: {
                status: "APPROVED",
            },
        }),

        employee_leave.count({
            where: {
                status: "REJECTED",
            },
        }),

        employee_leave.count({
            where: {
                status: "CANCELLED",
            },
        }),
    ]);

    return {
        total,
        pending,
        approved,
        rejected,
        cancelled,
    };
};

/* =========================================================
   ADMIN - GET LEAVE DETAILS BY UUID
========================================================= */

const getAdminEmployeeLeaveByUuid = async ({
    uuid,
    transaction = null,
}) => {
    return await employee_leave.findOne({
        where: {
            uuid,
        },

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
            "reason",
            "attachment",
            "status",
            "admin_remarks",
            "approved_by",
            "approved_at",
            "rejected_by",
            "rejected_at",
            "createdAt",
            "updatedAt",
        ],

        include: [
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
                required: true,
            },
            {
                model: user,
                as: "approvedBy",
                attributes: [
                    "id",
                    "first_name",
                    "last_name",
                    "email",
                ],
                required: false,
            },
            {
                model: user,
                as: "rejectedBy",
                attributes: [
                    "id",
                    "first_name",
                    "last_name",
                    "email",
                ],
                required: false,
            },
        ],

        transaction,
    });
};

/* =========================================================
   ADMIN - APPROVE EMPLOYEE LEAVE
========================================================= */

const approveEmployeeLeave = async ({
    uuid,
    approved_by,
    admin_remarks,
    transaction = null,
}) => {
    const leave = await employee_leave.findOne({
        where: {
            uuid,
        },

        attributes: [
            "id",
            "uuid",
            "employee_id",
            "status",
        ],

        transaction,
    });

    if (!leave) {
        return {
            outcome: "NOT_FOUND",
        };
    }

    if (leave.status !== "PENDING") {
        return {
            outcome: "INVALID_STATUS",
            currentStatus: leave.status,
        };
    }

    const [updatedRows] = await employee_leave.update(
        {
            status: "APPROVED",
            approved_by,
            approved_at: new Date(),
            admin_remarks: admin_remarks || null,
            rejected_by: null,
            rejected_at: null,
        },
        {
            where: {
                id: leave.id,
                status: "PENDING",
            },

            transaction,
        }
    );

    if (!updatedRows) {
        const latestLeave = await employee_leave.findOne({
            where: {
                id: leave.id,
            },
            attributes: ["status"],
            transaction,
        });

        return {
            outcome: "INVALID_STATUS",
            currentStatus: latestLeave?.status || leave.status,
        };
    }

    const updatedLeave = await getAdminEmployeeLeaveByUuid({
        uuid,
        transaction,
    });

    return {
        outcome: "APPROVED",
        leave: updatedLeave,
    };
};

/* =========================================================
   ADMIN - REJECT EMPLOYEE LEAVE
========================================================= */

const rejectEmployeeLeave = async ({
    uuid,
    rejected_by,
    admin_remarks,
    transaction = null,
}) => {
    const leave = await employee_leave.findOne({
        where: {
            uuid,
        },

        attributes: [
            "id",
            "uuid",
            "employee_id",
            "status",
        ],

        transaction,
    });

    if (!leave) {
        return {
            outcome: "NOT_FOUND",
        };
    }

    if (leave.status !== "PENDING") {
        return {
            outcome: "INVALID_STATUS",
            currentStatus: leave.status,
        };
    }

    const [updatedRows] = await employee_leave.update(
        {
            status: "REJECTED",
            rejected_by,
            rejected_at: new Date(),
            admin_remarks: admin_remarks || null,
            approved_by: null,
            approved_at: null,
        },
        {
            where: {
                id: leave.id,
                status: "PENDING",
            },

            transaction,
        }
    );

    if (!updatedRows) {
        const latestLeave = await employee_leave.findOne({
            where: {
                id: leave.id,
            },
            attributes: ["status"],
            transaction,
        });

        return {
            outcome: "INVALID_STATUS",
            currentStatus: latestLeave?.status || leave.status,
        };
    }

    const updatedLeave = await getAdminEmployeeLeaveByUuid({
    uuid,
    transaction,
});

    return {
        outcome: "REJECTED",
        leave: updatedLeave,
    };
};

/* =========================================================
   GET ACTIVE LEAVE ADMIN USERS
========================================================= */

const getLeaveAdminUsers = async () => {
    return await user.findAll({
        where: {
            role: {
                [Op.in]: ["SUPER_ADMIN", "ADMIN"],
            },
            status: "ACTIVE",
        },

        attributes: [
            "id",
            "first_name",
            "last_name",
            "email",
            "role",
        ],

        order: [
            ["id", "ASC"],
        ],
    });
};

/* =========================================================
   ADMIN - GET ALL EMPLOYEE LEAVES
========================================================= */

const getAllEmployeeLeaves = async ({
    employee_id,
    start_date,
    end_date,
    leave_type,
    duration_type,
    status,
}) => {
    const where = {};

    if (employee_id) {
        where.employee_id = employee_id;
    }

    if (start_date && end_date) {
        where.start_date = {
            [Op.lte]: end_date,
        };

        where.end_date = {
            [Op.gte]: start_date,
        };
    } else if (start_date) {
        where.end_date = {
            [Op.gte]: start_date,
        };
    } else if (end_date) {
        where.start_date = {
            [Op.lte]: end_date,
        };
    }

    if (leave_type) {
        where.leave_type = leave_type;
    }

    if (duration_type) {
        where.duration_type = duration_type;
    }

    if (status) {
        where.status = status;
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
            "reason",
            "attachment",
            "status",
            "admin_remarks",
            "approved_by",
            "approved_at",
            "rejected_by",
            "rejected_at",
            "createdAt",
            "updatedAt",
        ],

        include: [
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
                required: true,
            },
            {
                model: user,
                as: "approvedBy",
                attributes: [
                    "id",
                    "first_name",
                    "last_name",
                    "email",
                ],
                required: false,
            },
            {
                model: user,
                as: "rejectedBy",
                attributes: [
                    "id",
                    "first_name",
                    "last_name",
                    "email",
                ],
                required: false,
            },
        ],

        order: [
            ["createdAt", "DESC"],
            ["id", "DESC"],
        ],
    });
};

/* =========================================================
   GET EMPLOYEE LEAVE DETAILS BY ID
========================================================= */

const getEmployeeLeaveDetails = async (leaveId) => {
    return await employee_leave.findByPk(leaveId, {
        attributes: [
            "id",
            "uuid",
            "employee_id",
            "leave_type",
            "duration_type",
            "start_date",
            "end_date",
            "total_days",
            "reason",
            "status",
            "admin_remarks",
            "approved_by",
            "approved_at",
            "rejected_by",
            "rejected_at",
            "createdAt",
            "updatedAt",
        ],

        include: [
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
                required: true,
            },
        ],
    });
};

module.exports = {
    createEmployeeLeave,
    getEmployeeLeaves,
    getEmployeeLeaveByUuid,
    getEmployeeLeaveDetails,
    cancelEmployeeLeave,

    getAllEmployeeLeaves,
    getAdminEmployeeLeaveByUuid,
    getEmployeeLeaveStats,

    approveEmployeeLeave,
    rejectEmployeeLeave,

    getLeaveAdminUsers,

    getApprovedEmployeeLeavesForAttendance,
};
