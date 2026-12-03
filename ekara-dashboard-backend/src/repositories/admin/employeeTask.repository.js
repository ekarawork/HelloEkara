
"use strict";

const { Op } = require("sequelize");

const {
    employee_task,
    employee,
} = require("../../database/models");

/* ========================= Employee Include ========================= */

const employeeInclude = [
    {
        model: employee,
        as: "employee",
        attributes: [
            "id",
            "uuid",
            "employee_code",
            "first_name",
            "last_name",
            "email",
            "department",
            "designation",
        ],
        required: true,
    },
];

/* ========================= Employee Task List ========================= */

const getEmployeeTasks = async ({
    page = 1,
    limit = 10,
    search = "",
    employee_id,
    status,
    priority,
    category,
    start_date,
    end_date,
    due_start_date,
    due_end_date,
}) => {
    const offset = (page - 1) * limit;

    const where = {};

    /* ========================= Search ========================= */

    if (search) {
        where[Op.or] = [
            {
                title: {
                    [Op.like]: `%${search}%`,
                },
            },
            {
                description: {
                    [Op.like]: `%${search}%`,
                },
            },
        ];
    }

    /* ========================= Filters ========================= */

    if (employee_id) {
        where.employee_id = employee_id;
    }

    if (status) {
        where.status = status;
    }

    if (priority) {
        where.priority = priority;
    }

    if (category) {
        where.category = category;
    }

    /* ========================= Created Date Filter ========================= */

    if (start_date || end_date) {
        where.createdAt = {};

        if (start_date) {
            where.createdAt[Op.gte] = new Date(start_date);
        }

        if (end_date) {
            const endDate = new Date(end_date);
            endDate.setHours(23, 59, 59, 999);

            where.createdAt[Op.lte] = endDate;
        }
    }

    /* ========================= Due Date Filter ========================= */

    if (due_start_date || due_end_date) {
        where.due_date = {};

        if (due_start_date) {
            where.due_date[Op.gte] = new Date(due_start_date);
        }

        if (due_end_date) {
            const dueEndDate = new Date(due_end_date);
            dueEndDate.setHours(23, 59, 59, 999);

            where.due_date[Op.lte] = dueEndDate;
        }
    }

    /* ========================= Paginated Task Query ========================= */

    const {
        count,
        rows,
    } = await employee_task.findAndCountAll({
        where,
        include: employeeInclude,
        offset,
        limit,
        distinct: true,
        order: [
            ["createdAt", "DESC"],
            ["id", "DESC"],
        ],
    });

    /* ========================= Global Status Counts ========================= */

    const statuses = [
        "PENDING",
        "IN_PROGRESS",
        "COMPLETED",
        "OVERDUE",
    ];

    const statusCounts = await Promise.all(
        statuses.map(async (taskStatus) => {
            const total = await employee_task.count({
                where: {
                    ...where,
                    status: taskStatus,
                },
                include: employeeInclude,
                distinct: true,
                col: "id",
            });

            return [taskStatus, total];
        })
    );

    const statusStats = Object.fromEntries(statusCounts);

    /* ========================= Stats ========================= */

    const stats = {
        totalTasks: count,
        pending: statusStats.PENDING || 0,
        inProgress: statusStats.IN_PROGRESS || 0,
        completed: statusStats.COMPLETED || 0,
        overdue: statusStats.OVERDUE || 0,
    };

    /* ========================= Response ========================= */

    return {
        count,
        rows,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
        stats,
    };
};

/* ========================= Employee Task Details ========================= */

const getEmployeeTaskDetails = async (uuid) => {
    return await employee_task.findOne({
        where: {
            uuid,
        },
        include: [
            {
                model: employee,
                as: "employee",
                attributes: [
                    "id",
                    "uuid",
                    "employee_code",
                    "first_name",
                    "last_name",
                    "email",
                    "phone",
                    "department",
                    "designation",
                ],
                required: true,
            },
        ],
    });
};

/* ========================= Exports ========================= */

module.exports = {
    getEmployeeTasks,
    getEmployeeTaskDetails,
};
