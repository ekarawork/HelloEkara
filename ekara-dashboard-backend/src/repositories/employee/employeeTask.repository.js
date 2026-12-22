
"use strict";

const { Op, fn, col, literal } = require("sequelize");

const {
    employee_task,
    employee,
    user,
} = require("../../database/models");

/* ========================= Employee Task ========================= */

// Create employee task
const createEmployeeTask = async (
    payload,
    transaction
) => {
    return await employee_task.create(
        payload,
        {
            transaction,
        }
    );
};

// Find employee task by ID
const findById = async (
    id,
    options = {}
) => {
    return await employee_task.findByPk(
        id,
        {
            ...options,
        }
    );
};

// Find employee task by UUID
const findByUuid = async (uuid, options = {}) => {
    return await employee_task.findOne({
        ...options,
        where: {
            uuid,
            ...(options.where || {}),
        },
    });
};

// Update employee task
const updateEmployeeTask = async (
    taskData,
    payload,
    transaction
) => {
    return await taskData.update(
        payload,
        {
            transaction,
        }
    );
};

/* ========================= Employee Task List ========================= */

const getEmployeeTasks = async ({
    employee_id,
    user_id,
    page = 1,
    limit = 10,
    search = "",
    status,
    priority,
    category,
    task_date,
    due_date,
    start_date,
    end_date,
    sortBy = "createdAt",
    sortOrder = "DESC",
}) => {
    const offset = (page - 1) * limit;

    const where = {
        employee_id,
        created_by: user_id,
    };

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
            {
                category: {
                    [Op.like]: `%${search}%`,
                },
            },
        ];
    }

    /* ========================= Filters ========================= */

    if (status) {
        where.status = status;
    }

    if (priority) {
        where.priority = priority;
    }

    if (category) {
        where.category = category;
    }

    if (task_date) {
        where.task_date = task_date;
    }

    if (due_date) {
        where.due_date = due_date;
    }

    /* ========================= Date Range ========================= */

    if (start_date || end_date) {
        where.task_date = {
            ...(start_date && {
                [Op.gte]: start_date,
            }),
            ...(end_date && {
                [Op.lte]: end_date,
            }),
        };
    }

    /* ========================= Sorting ========================= */

    const allowedSortFields = [
        "createdAt",
        "updatedAt",
        "task_date",
        "due_date",
        "title",
        "priority",
        "status",
    ];

    const safeSortBy = allowedSortFields.includes(sortBy)
        ? sortBy
        : "createdAt";

    const safeSortOrder =
        sortOrder === "ASC" ? "ASC" : "DESC";

    /* ========================= Query ========================= */

    const {
        count,
        rows,
    } = await employee_task.findAndCountAll({
        where,

        include: [
            {
                model: employee,
                as: "employee",
                attributes: [
                    "id",
                    "uuid",
                    "first_name",
                    "last_name",
                    "employee_code",
                    "email",
                    "department",
                    "designation",
                    "profile_image",
                    "status",
                ],
                required: false,
            },
        ],

        distinct: true,

        offset,
        limit,

        order: [
            [safeSortBy, safeSortOrder],
            ["id", "DESC"],
        ],
    });

    return {
        count,
        rows,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
    };
};

/* ========================= Employee Task Details ========================= */

const getEmployeeTaskDetails = async (
    uuid,
    employee_id,
    user_id
) => {
    return await employee_task.findOne({
        where: {
            uuid,
            employee_id,
            created_by: user_id,
        },

        include: [
            {
                model: employee,
                as: "employee",
                attributes: [
                    "id",
                    "uuid",
                    "first_name",
                    "last_name",
                    "employee_code",
                    "email",
                    "department",
                    "designation",
                    "profile_image",
                    "status",
                ],
                required: false,
            },
            {
                model: user,
                as: "createdBy",
                attributes: [
                    "id",
                    "uuid",
                    "email",
                    "role",
                ],
                required: false,
            },
            {
                model: user,
                as: "updatedBy",
                attributes: [
                    "id",
                    "uuid",
                    "email",
                    "role",
                ],
                required: false,
            },
        ],
    });
};

/* ========================= Employee Task Status ========================= */

// Update employee task status
const updateEmployeeTaskStatus = async (
    taskData,
    status,
    userId,
    transaction
) => {
    const updatePayload = {
        status,
        updated_by: userId,
    };

    /* ========================= Completion ========================= */

    if (status === "COMPLETED") {
        updatePayload.completed_at = new Date();
    } else {
        updatePayload.completed_at = null;
    }

    await taskData.update(
        updatePayload,
        {
            transaction,
        }
    );

    return taskData;
};

/* ========================= Employee Task Completion ========================= */

// Complete employee task
const completeEmployeeTask = async (
    taskData,
    userId,
    transaction
) => {
    await taskData.update(
        {
            status: "COMPLETED",
            completed_at: new Date(),
            updated_by: userId,
        },
        {
            transaction,
        }
    );

    return taskData;
};

/* ========================= Overdue Reason Submission ========================= */

// Submit employee overdue task reason
const submitOverdueReason = async (
    taskData,
    reason,
    transaction
) => {
    await taskData.update(
        {
            overdue_reason: reason,

            overdue_reason_submitted_at: new Date(),

            overdue_review_status: "PENDING",

            overdue_admin_remark: null,

            overdue_reviewed_by: null,

            overdue_reviewed_at: null,
        },
        {
            transaction,
        }
    );

    return taskData;
};

/* ========================= Overdue Tasks ========================= */

// Get overdue employee tasks
const getOverdueEmployeeTasks = async (
    employee_id,
    user_id,
    options = {}
) => {
    const today = new Date().toISOString().slice(0, 10);

    return await employee_task.findAll({
        where: {
            employee_id,
            created_by: user_id,
            status: {
                [Op.in]: ["PENDING", "IN_PROGRESS", "OVERDUE"],
            },
            due_date: {
                [Op.lt]: today,
            },
        },
        order: [["due_date", "ASC"]],
        ...options,
    });
};

// Update overdue employee tasks
const updateOverdueEmployeeTasks = async (
    employee_id,
    user_id,
    transaction
) => {
    const today = new Date().toISOString().slice(0, 10);

    return await employee_task.update(
        {
            status: "OVERDUE",
        },
        {
            where: {
                employee_id,
                created_by: user_id,
                status: {
                    [Op.in]: ["PENDING", "IN_PROGRESS"],
                },
                due_date: {
                    [Op.lt]: today,
                },
            },
            transaction,
        }
    );
};

/* ========================= Soft Delete ========================= */

// Soft delete employee task
const deleteEmployeeTask = async (
    taskData,
    transaction
) => {
    return await taskData.destroy({
        transaction,
    });
};

/* ========================= Deleted Employee Task ========================= */

// Find deleted employee task
const findDeletedByUuid = async (
    uuid,
    employee_id
) => {
    return await employee_task.findOne({
        where: {
            uuid,
            employee_id,
        },
        paranoid: false,
    }).then((taskData) => {
        if (!taskData || !taskData.deleted_at) {
            return null;
        }

        return taskData;
    });
};

/* ========================= Restore Employee Task ========================= */

// Restore employee task
const restoreEmployeeTask = async (
    uuid,
    employee_id,
    userId,
    transaction
) => {
    const taskData = await employee_task.findOne({
        where: {
            uuid,
            employee_id,
            deleted_at: {
                [Op.ne]: null,
            },
        },

        paranoid: false,
        transaction,
    });

    if (!taskData) {
        return null;
    }

    await taskData.restore({
        transaction,
    });

    await taskData.update(
        {
            updated_by: userId,
        },
        {
            transaction,
        }
    );

    await taskData.reload({
        transaction,
    });

    return taskData;
};

/* ========================= Force Delete ========================= */

// Permanently delete employee task
const forceDeleteEmployeeTask = async (
    taskData,
    transaction
) => {
    return await taskData.destroy({
        force: true,
        transaction,
    });
};

/* ========================= Trash Employee Tasks ========================= */

/* ========================= Trash Employee Tasks ========================= */

const getTrashEmployeeTasks = async ({
    employee_id,
    user_id,
    page = 1,
    limit = 10,
    search = "",
    priority,
    status,
    category,
}) => {
    const offset = (page - 1) * limit;

    const where = {
        employee_id,
        created_by: user_id,
        deleted_at: {
            [Op.ne]: null,
        },
    };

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

    if (priority) {
        where.priority = priority;
    }

    if (status) {
        where.status = status;
    }

    if (category) {
        where.category = category;
    }

    /* ========================= Query ========================= */

    const {
        count,
        rows,
    } = await employee_task.findAndCountAll({
        where,

        paranoid: false,

        include: [
            {
                model: employee,
                as: "employee",
                attributes: [
                    "id",
                    "uuid",
                    "first_name",
                    "last_name",
                    "employee_code",
                    "profile_image",
                ],
                required: false,
            },
        ],

        distinct: true,

        offset,
        limit,

        order: [
            ["deleted_at", "DESC"],
        ],
    });

    return {
        count,
        rows,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
    };
};

/* ========================= Monthly Progress Report ========================= */

const getMonthlyTaskProgress = async ({
    employee_id,
    month,
    year,
}) => {
    const startDate = `${year}-${String(month).padStart(2, "0")}-01`;

    const nextMonthDate = new Date(
        Number(year),
        Number(month),
        1
    );

    const endDate = nextMonthDate
        .toISOString()
        .slice(0, 10);

    const monthWhere = {
        employee_id,

        task_date: {
            [Op.gte]: startDate,
            [Op.lt]: endDate,
        },
    };

    const completedWhere = {
        employee_id,

        status: "COMPLETED",

        completed_at: {
            [Op.gte]: new Date(startDate),
            [Op.lt]: new Date(endDate),
        },
    };

    const [
        totalTasks,
        completedTasks,
        pendingTasks,
        inProgressTasks,
        overdueTasks,
        cancelledTasks,
        completedOnTime,
        completedLate,
    ] = await Promise.all([
        employee_task.count({
            where: monthWhere,
        }),

        employee_task.count({
            where: {
                ...monthWhere,
                status: "COMPLETED",
            },
        }),

        employee_task.count({
            where: {
                ...monthWhere,
                status: "PENDING",
            },
        }),

        employee_task.count({
            where: {
                ...monthWhere,
                status: "IN_PROGRESS",
            },
        }),

        employee_task.count({
            where: {
                ...monthWhere,
                status: "OVERDUE",
            },
        }),

        employee_task.count({
            where: {
                ...monthWhere,
                status: "CANCELLED",
            },
        }),

        employee_task.count({
            where: {
                ...completedWhere,

                due_date: {
                    [Op.gte]: col("completed_at"),
                },
            },
        }),

        employee_task.count({
            where: {
                ...completedWhere,

                due_date: {
                    [Op.lt]: col("completed_at"),
                },
            },
        }),
    ]);

    const eligibleTasks =
        totalTasks - cancelledTasks;

    const completionRate =
        eligibleTasks > 0
            ? Number(
                (
                    (completedTasks / eligibleTasks) * 100
                ).toFixed(2)
            )
            : 0;

    return {
        month: Number(month),
        year: Number(year),

        total_tasks: totalTasks,
        completed_tasks: completedTasks,
        pending_tasks: pendingTasks,
        in_progress_tasks: inProgressTasks,
        overdue_tasks: overdueTasks,
        cancelled_tasks: cancelledTasks,

        eligible_tasks: eligibleTasks,

        completion_rate: completionRate,

        completed_on_time: completedOnTime,
        completed_late: completedLate,
    };
};

/* ========================= Monthly Completed Tasks ========================= */

// Tasks completed in selected month,
// regardless of their task creation date.
const getMonthlyCompletedTasks = async ({
    employee_id,
    month,
    year,
}) => {
    const startDate = new Date(
        Number(year),
        Number(month) - 1,
        1
    );

    const endDate = new Date(
        Number(year),
        Number(month),
        1
    );

    return await employee_task.findAll({
        where: {
            employee_id,

            status: "COMPLETED",

            completed_at: {
                [Op.gte]: startDate,
                [Op.lt]: endDate,
            },
        },

        order: [
            ["completed_at", "DESC"],
        ],
    });
};

/* ========================= Daily Progress ========================= */

const getDailyTaskProgress = async ({
    employee_id,
    start_date,
    end_date,
}) => {
    return await employee_task.findAll({
        attributes: [
            "task_date",

            [
                fn("COUNT", col("id")),
                "total_tasks",
            ],

            [
                fn(
                    "SUM",
                    literal(
                        "CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END"
                    )
                ),
                "completed_tasks",
            ],

            [
                fn(
                    "SUM",
                    literal(
                        "CASE WHEN status IN ('PENDING', 'OVERDUE') THEN 1 ELSE 0 END"
                    )
                ),
                "pending_tasks",
            ],
        ],

        where: {
            employee_id,

            task_date: {
                [Op.between]: [
                    start_date,
                    end_date,
                ],
            },
        },

        group: ["task_date"],

        order: [
            ["task_date", "ASC"],
        ],

        raw: true,
    });
};

/* ========================= Weekly Progress ========================= */

const getWeeklyTaskProgress = async ({
    employee_id,
    start_date,
    end_date,
}) => {
    return await employee_task.findAll({
        attributes: [
            [
                fn(
                    "YEARWEEK",
                    col("task_date"),
                    1
                ),
                "week",
            ],

            [
                fn("COUNT", col("id")),
                "total_tasks",
            ],

            [
                fn(
                    "SUM",
                    literal(
                        "CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END"
                    )
                ),
                "completed_tasks",
            ],

            [
                fn(
                    "SUM",
                    literal(
                        "CASE WHEN status IN ('PENDING', 'OVERDUE') THEN 1 ELSE 0 END"
                    )
                ),
                "pending_tasks",
            ],
        ],

        where: {
            employee_id,

            task_date: {
                [Op.between]: [
                    start_date,
                    end_date,
                ],
            },
        },

        group: [
            literal("YEARWEEK(task_date, 1)"),
        ],

        order: [
            [literal("YEARWEEK(task_date, 1)"), "ASC"],
        ],

        raw: true,
    });
};

/* ========================= Category Progress ========================= */

const getCategoryTaskProgress = async ({
    employee_id,
    start_date,
    end_date,
}) => {
    return await employee_task.findAll({
        attributes: [
            "category",

            [
                fn("COUNT", col("id")),
                "total_tasks",
            ],

            [
                fn(
                    "SUM",
                    literal(
                        "CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END"
                    )
                ),
                "completed_tasks",
            ],

            [
                fn(
                    "SUM",
                    literal(
                        "CASE WHEN status = 'OVERDUE' THEN 1 ELSE 0 END"
                    )
                ),
                "overdue_tasks",
            ],
        ],

        where: {
            employee_id,

            task_date: {
                [Op.between]: [
                    start_date,
                    end_date,
                ],
            },
        },

        group: ["category"],

        order: [
            ["category", "ASC"],
        ],

        raw: true,
    });
};

/* ========================= Find Employee ========================= */

const findEmployeeById = async (
    id,
    options = {}
) => {
    return await employee.findByPk(
        id,
        {
            ...options,
        }
    );
};

/* ========================= Find User ========================= */

const findUserById = async (
    id,
    options = {}
) => {
    return await user.findByPk(
        id,
        {
            ...options,
        }
    );
};

/* ========================= Employee Task Details By ID ========================= */

const getEmployeeTaskDetailsById = async (id) => {
    return await employee_task.findByPk(id, {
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
                    "employee_code",
                ],
                required: false,
            },
        ],
    });
};

/* ========================= Get Task Admin Users ========================= */

const getTaskAdminUsers = async () => {
    return await user.findAll({
        where: {
            role: {
                [Op.in]: ["SUPER_ADMIN", "ADMIN"],
            },
            status: "ACTIVE",
        },
        attributes: ["id"],
        raw: true,
    });
};

/* ========================= Newly Overdue Employee Tasks ========================= */

// Get tasks that are becoming overdue for the first time
const getNewlyOverdueEmployeeTasks = async (
    employee_id,
    user_id
) => {
    const today = new Date().toISOString().slice(0, 10);

    return await employee_task.findAll({
        where: {
            employee_id,
            created_by: user_id,

            status: {
                [Op.in]: [
                    "PENDING",
                    "IN_PROGRESS",
                ],
            },

            due_date: {
                [Op.lt]: today,
            },
        },

        attributes: [
            "id",
            "uuid",
            "title",
            "employee_id",
            "created_by",
        ],
    });
};

/* ========================= Exports ========================= */

module.exports = {
    createEmployeeTask,

    findById,
    findByUuid,

    updateEmployeeTask,

    getEmployeeTasks,
    getEmployeeTaskDetails,

    updateEmployeeTaskStatus,
    completeEmployeeTask,

    getOverdueEmployeeTasks,
    updateOverdueEmployeeTasks,

    deleteEmployeeTask,
    findDeletedByUuid,
    restoreEmployeeTask,
    forceDeleteEmployeeTask,
    getTrashEmployeeTasks,

    getMonthlyTaskProgress,
    getMonthlyCompletedTasks,
    getDailyTaskProgress,
    getWeeklyTaskProgress,
    getCategoryTaskProgress,
    submitOverdueReason,
    findEmployeeById,
    findUserById,
    getEmployeeTaskDetailsById,
getTaskAdminUsers,
getNewlyOverdueEmployeeTasks,
};
