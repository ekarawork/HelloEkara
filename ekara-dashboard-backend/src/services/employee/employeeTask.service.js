
"use strict";

const {employeeMyTaskRepository} = require("../../repositories/index");

const ApiError = require("../../utils/ApiError");

const {
    sequelize,
} = require("../../database/models");

const logger = require("../../utils/winston.util");
const employeeTaskOverdueNotificationService = require(
    "./employeeTaskOverdueNotification.service"
);
// Sanitize employee task response
const sanitizeEmployeeTask = (taskData) => {
    if (!taskData) {
        return null;
    }

    const data =
        typeof taskData.toJSON === "function"
            ? taskData.toJSON()
            : { ...taskData };

    // Remove sensitive user fields
    if (data.createdBy) {
        delete data.createdBy.password;
    }

    if (data.updatedBy) {
        delete data.updatedBy.password;
    }

    if (data.employee) {
        delete data.employee.password;
    }

    return data;
};

// Sanitize task list
const sanitizeEmployeeTasks = (tasks) => {
    return tasks.map((task) =>
        sanitizeEmployeeTask(task)
    );
};

// Get month date range
const getMonthDateRange = (
    month,
    year
) => {
    const startDate =
        `${year}-${String(month).padStart(2, "0")}-01`;

    const nextMonthDate = new Date(
        Number(year),
        Number(month),
        1
    );

    const endDate =
        `${nextMonthDate.getFullYear()}-${String(
            nextMonthDate.getMonth() + 1
        ).padStart(2, "0")}-01`;

    return {
        startDate,
        endDate,
    };
};

/* ========================= Validate Employee ========================= */

// Verify that logged-in user belongs to the employee record
const validateEmployee = async (
    employeeId,
    userId,
    transaction
) => {
    if (!employeeId) {
        throw new ApiError(
            400,
            "Employee information is required."
        );
    }

    const employeeData =
        await employeeMyTaskRepository.findEmployeeById(
            employeeId,
            {
                transaction,
            }
        );

    if (!employeeData) {
        throw new ApiError(
            404,
            "Employee not found."
        );
    }

    if (
        employeeData.status !== "ACTIVE"
    ) {
        throw new ApiError(
            403,
            "Inactive employees cannot manage personal tasks."
        );
    }

    if (
        userId &&
        Number(employeeData.user_id) !== Number(userId)
    ) {
        throw new ApiError(
            403,
            "You are not authorized to access this employee account."
        );
    }

    return employeeData;
};

/* ========================= Find Own Task ========================= */

// Find task belonging to logged-in employee
const findOwnTask = async (
    uuid,
    employeeId,
    options = {}
) => {
    const taskData =
        await employeeMyTaskRepository.findByUuid(
            uuid,
            {
                where: {
                    employee_id: employeeId,
                },
                ...options,
            }
        );

    if (!taskData) {
        throw new ApiError(
            404,
            "Employee task not found."
        );
    }

    return taskData;
};


/* ========================= Refresh Overdue Tasks ========================= */

// Update overdue tasks and notify employees only once
const refreshOverdueEmployeeTasks = async (
    employeeId,
    userId
) => {
    try {
        // 1. Find newly overdue tasks
        const newlyOverdueTasks =
            await employeeMyTaskRepository.getNewlyOverdueEmployeeTasks(
                employeeId,
                userId
            );

        if (!newlyOverdueTasks.length) {
            return;
        }

        // 2. Update task status to OVERDUE
        await employeeMyTaskRepository.updateOverdueEmployeeTasks(
            employeeId,
            userId
        );

        // 3. Send notifications
        await Promise.allSettled(
            newlyOverdueTasks.map((task) =>
                employeeTaskOverdueNotificationService
                    .notifyEmployeeTaskOverdue(task.id)
            )
        );

    } catch (error) {
        logger.error(
            "Refresh overdue employee tasks failed:",
            error
        );
    }
};

/* ========================= Create Employee Task ========================= */

const createEmployeeTask = async (
    payload,
    employeeId,
    userId
) => {
    const transaction =
        await sequelize.transaction();

    try {
        /* ========================= Employee Validation ========================= */

        await validateEmployee(
            employeeId,
            userId,
            transaction
        );

        /* ========================= Date Validation ========================= */

        if (
            payload.task_date &&
            payload.due_date &&
            payload.due_date < payload.task_date
        ) {
            throw new ApiError(
                400,
                "Due date cannot be earlier than task date."
            );
        }

        /* ========================= Task Data ========================= */

        const taskData = {
            employee_id: employeeId,

            title: payload.title,

            description:
                payload.description || null,

            category:
                payload.category || null,

            priority:
                payload.priority || "MEDIUM",

            status: "PENDING",

            task_date: payload.task_date,

            due_date: payload.due_date,

            reminder_at:
                payload.reminder_at || null,

            completed_at: null,

            notes:
                payload.notes || null,

            created_by: userId || null,

            updated_by: userId || null,
        };

        /* ========================= Create Task ========================= */

        const createdTask =
            await employeeMyTaskRepository.createEmployeeTask(
                taskData,
                transaction
            );

        /* ========================= Commit ========================= */

        await transaction.commit();

        return sanitizeEmployeeTask(
            createdTask
        );

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);

        throw error;
    }
};

/* ========================= Get Employee Task ========================= */

const getEmployeeTask = async (
    uuid,
    employeeId,
    userId
) => {
    await validateEmployee(
        employeeId,
        userId
    );

    const taskData =
    await employeeMyTaskRepository.getEmployeeTaskDetails(
        uuid,
        employeeId,
        userId
    );

    if (!taskData) {
        throw new ApiError(
            404,
            "Employee task not found."
        );
    }

    return sanitizeEmployeeTask(
        taskData
    );
};

/* ========================= Get Employee Tasks ========================= */

const getEmployeeTasks = async (
    query,
    employeeId,
    userId
) => {
    await validateEmployee(
        employeeId,
        userId
    );

    // Refresh overdue statuses before listing tasks
   await refreshOverdueEmployeeTasks(
    employeeId,
    userId
);

    const result =
        await employeeMyTaskRepository.getEmployeeTasks({
    ...query,
    employee_id: employeeId,
    user_id: userId,
});

    result.rows =
        sanitizeEmployeeTasks(
            result.rows
        );

    return result;
};

/* ========================= Update Employee Task ========================= */

const updateEmployeeTask = async (
    uuid,
    payload,
    employeeId,
    userId
) => {
    const transaction =
        await sequelize.transaction();

    try {
        /* ========================= Employee Validation ========================= */

        await validateEmployee(
            employeeId,
            userId,
            transaction
        );

        /* ========================= Find Own Task ========================= */

        const taskData =
            await employeeMyTaskRepository.findByUuid(
                uuid,
                {
                    where: {
                        employee_id: employeeId,
                    },
                    transaction,
                }
            );

        if (!taskData) {
            throw new ApiError(
                404,
                "Employee task not found."
            );
        }

        /* ========================= Date Validation ========================= */

        const taskDate =
            payload.task_date !== undefined
                ? payload.task_date
                : taskData.task_date;

        const dueDate =
            payload.due_date !== undefined
                ? payload.due_date
                : taskData.due_date;

        if (
            taskDate &&
            dueDate &&
            dueDate < taskDate
        ) {
            throw new ApiError(
                400,
                "Due date cannot be earlier than task date."
            );
        }

        /* ========================= Allowed Fields ========================= */

        const allowedFields = [
            "title",
            "description",
            "category",
            "priority",
            "task_date",
            "due_date",
            "reminder_at",
            "notes",
        ];

        const updatePayload = {};

        allowedFields.forEach((field) => {
            if (payload[field] !== undefined) {
                updatePayload[field] =
                    payload[field];
            }
        });

        updatePayload.updated_by =
            userId || null;

        /* ========================= Update Task ========================= */

        await employeeMyTaskRepository.updateEmployeeTask(
            taskData,
            updatePayload,
            transaction
        );

        /* ========================= Commit ========================= */

        await transaction.commit();

        /* ========================= Get Updated Task ========================= */

        const updatedTask =
            await employeeMyTaskRepository.getEmployeeTaskDetails(
    uuid,
    employeeId,
    userId
);

        return sanitizeEmployeeTask(
            updatedTask
        );

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);

        throw error;
    }
};

/* ========================= Update Employee Task Status ========================= */

const updateEmployeeTaskStatus = async (
    uuid,
    status,
    employeeId,
    userId
) => {
    const allowedStatuses = [
        "PENDING",
        "IN_PROGRESS",
        "COMPLETED",
        "CANCELLED",
    ];

    if (!allowedStatuses.includes(status)) {
        throw new ApiError(
            400,
            "Invalid task status."
        );
    }

    const transaction =
        await sequelize.transaction();

    try {
        /* ========================= Employee Validation ========================= */

        await validateEmployee(
            employeeId,
            userId,
            transaction
        );

        /* ========================= Find Own Task ========================= */

        const taskData =
            await employeeMyTaskRepository.findByUuid(
                uuid,
                {
                    where: {
                        employee_id: employeeId,
                    },
                    transaction,
                }
            );

        if (!taskData) {
            throw new ApiError(
                404,
                "Employee task not found."
            );
        }

        /* ========================= Status Update ========================= */

        await employeeMyTaskRepository.updateEmployeeTaskStatus(
            taskData,
            status,
            userId,
            transaction
        );

        /* ========================= Commit ========================= */

        await transaction.commit();

        // Refresh overdue status if task was reopened
     await refreshOverdueEmployeeTasks(
    employeeId,
    userId
);
        /* ========================= Get Updated Task ========================= */

        const updatedTask =
    await employeeMyTaskRepository.getEmployeeTaskDetails(
        uuid,
        employeeId,
        userId
    );

        return sanitizeEmployeeTask(
            updatedTask
        );

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);

        throw error;
    }
};

const completeEmployeeTask = async (
    uuid,
    employeeId,
    userId
) => {
    const transaction =
        await sequelize.transaction();

    try {

        await validateEmployee(
            employeeId,
            userId,
            transaction
        );

        const taskData =
            await employeeMyTaskRepository.findByUuid(
                uuid,
                {
                    where: {
                        employee_id: employeeId,
                    },
                    transaction,
                }
            );

        if (!taskData) {
            throw new ApiError(
                404,
                "Employee task not found."
            );
        }

        if (taskData.status === "CANCELLED") {
            throw new ApiError(
                400,
                "Cancelled task cannot be completed."
            );
        }

        if (taskData.status === "COMPLETED") {
            throw new ApiError(
                400,
                "Task is already completed."
            );
        }

        await employeeMyTaskRepository.completeEmployeeTask(
            taskData,
            userId,
            transaction
        );

        await transaction.commit();

        const completedTask =
    await employeeMyTaskRepository.getEmployeeTaskDetails(
        uuid,
        employeeId,
        userId
    );

        return sanitizeEmployeeTask(
            completedTask
        );

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);

        throw error;
    }
};

const submitOverdueReason = async (
    uuid,
    reason,
    employeeId,
    userId
) => {
    const transaction =
        await sequelize.transaction();

    try {

        await validateEmployee(
            employeeId,
            userId,
            transaction
        );

        if (
            typeof reason !== "string" ||
            reason.trim().length < 5
        ) {
            throw new ApiError(
                400,
                "Please provide a valid overdue reason (minimum 5 characters)."
            );
        }

        if (reason.trim().length > 5000) {
            throw new ApiError(
                400,
                "Overdue reason cannot exceed 5000 characters."
            );
        }

        const taskData =
            await employeeMyTaskRepository.findByUuid(
                uuid,
                {
                    where: {
                        employee_id: employeeId,
                    },
                    transaction,
                }
            );

        if (!taskData) {
            throw new ApiError(
                404,
                "Employee task not found."
            );
        }

        if (taskData.status !== "OVERDUE") {
            throw new ApiError(
                400,
                "Overdue reason can only be submitted for overdue tasks."
            );
        }
        if (
            taskData.overdue_reason ||
            taskData.overdue_review_status
        ) {
            throw new ApiError(
                400,
                "Overdue reason has already been submitted for this task."
            );
        }
        await employeeMyTaskRepository.submitOverdueReason(
            taskData,
            reason.trim(),
            transaction
        );

        await transaction.commit();

        /* ========================= Notify Admin ========================= */

try {
    await employeeTaskOverdueNotificationService
        .notifyAdminOverdueReasonSubmitted(
            taskData.id
        );
} catch (notificationError) {
    logger.error(
        "Admin overdue reason notification failed:",
        notificationError
    );
}

        const updatedTask =
            await employeeMyTaskRepository.getEmployeeTaskDetails(
                uuid,
                employeeId,
                userId
            );

        return sanitizeEmployeeTask(
            updatedTask
        );

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);

        throw error;
    }
};

const getOverdueEmployeeTasks = async (
    employeeId,
    userId
) => {
    await validateEmployee(
        employeeId,
        userId
    );
await refreshOverdueEmployeeTasks(
    employeeId,
    userId
);

const tasks =
    await employeeMyTaskRepository.getOverdueEmployeeTasks(
        employeeId,
        userId
    );

    return sanitizeEmployeeTasks(
        tasks
    );
};

// Soft delete employee task
const deleteEmployeeTask = async (
    uuid,
    employeeId,
    userId
) => {
    const transaction =
        await sequelize.transaction();

    try {
        await validateEmployee(
            employeeId,
            userId,
            transaction
        );

        const taskData =
            await employeeMyTaskRepository.findByUuid(
                uuid,
                {
                    where: {
                        employee_id: employeeId,
                    },
                    transaction,
                }
            );

        if (!taskData) {
            throw new ApiError(
                404,
                "Employee task not found."
            );
        }

        await employeeMyTaskRepository.deleteEmployeeTask(
            taskData,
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

/* ========================= Restore Employee Task ========================= */

const restoreEmployeeTask = async (
    uuid,
    employeeId,
    userId
) => {
    const transaction =
        await sequelize.transaction();

    try {
        await validateEmployee(
            employeeId,
            userId,
            transaction
        );

        const taskData =
            await employeeMyTaskRepository.restoreEmployeeTask(
                uuid,
                employeeId,
                userId,
                transaction
            );

        if (!taskData) {
            throw new ApiError(
                404,
                "Deleted employee task not found."
            );
        }

        await transaction.commit();

        return sanitizeEmployeeTask(
            taskData
        );

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);

        throw error;
    }
};

/* ========================= Force Delete Employee Task ========================= */

const forceDeleteEmployeeTask = async (
    uuid,
    employeeId,
    userId
) => {
    const transaction =
        await sequelize.transaction();

    try {
        await validateEmployee(
            employeeId,
            userId,
            transaction
        );

        const taskData =
            await employeeMyTaskRepository.findDeletedByUuid(
                uuid,
                employeeId
            );

        if (!taskData) {
            throw new ApiError(
                404,
                "Deleted employee task not found."
            );
        }

        if (!taskData.deleted_at) {
            throw new ApiError(
                400,
                "Task must be soft deleted before permanent deletion."
            );
        }

        await employeeMyTaskRepository.forceDeleteEmployeeTask(
            taskData,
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

/* ========================= Get Trash Employee Tasks ========================= */

/* ========================= Get Trash Employee Tasks ========================= */

const getTrashEmployeeTasks = async (
    query,
    employeeId,
    userId
) => {
    await validateEmployee(
        employeeId,
        userId
    );

    const result =
        await employeeMyTaskRepository.getTrashEmployeeTasks({
            ...query,
            employee_id: employeeId,
            user_id: userId,
        });

    result.rows =
        sanitizeEmployeeTasks(
            result.rows
        );

    return result;
};

/* ========================= Monthly Task Progress Report ========================= */

const getMonthlyTaskProgress = async (
    month,
    year,
    employeeId,
    userId
) => {
    await validateEmployee(
        employeeId,
        userId
    );

    if (
        !Number.isInteger(Number(month)) ||
        Number(month) < 1 ||
        Number(month) > 12
    ) {
        throw new ApiError(
            400,
            "Month must be between 1 and 12."
        );
    }

    if (
        !Number.isInteger(Number(year)) ||
        Number(year) < 2000
    ) {
        throw new ApiError(
            400,
            "Invalid report year."
        );
    }

    const selectedMonth = Number(month);
    const selectedYear = Number(year);

    /* ========================= Date Range ========================= */

    const {
        startDate,
        endDate,
    } = getMonthDateRange(
        selectedMonth,
        selectedYear
    );

    /* ========================= Refresh Overdue Tasks ========================= */

   await refreshOverdueEmployeeTasks(
    employeeId,
    userId
);

    /* ========================= Monthly Summary ========================= */

    const summary =
        await employeeMyTaskRepository.getMonthlyTaskProgress({
            employee_id: employeeId,
            month: selectedMonth,
            year: selectedYear,
        });

    /* ========================= Tasks Completed During Selected Month ========================= */

    const completedDuringMonth =
        await employeeMyTaskRepository.getMonthlyCompletedTasks({
            employee_id: employeeId,
            month: selectedMonth,
            year: selectedYear,
        });

    /* ========================= Daily Progress ========================= */

    const dailyProgress =
        await employeeMyTaskRepository.getDailyTaskProgress({
            employee_id: employeeId,
            start_date: startDate,
            end_date: endDate,
        });

    /* ========================= Weekly Progress ========================= */

    const weeklyProgress =
        await employeeMyTaskRepository.getWeeklyTaskProgress({
            employee_id: employeeId,
            start_date: startDate,
            end_date: endDate,
        });

    /* ========================= Category Progress ========================= */

    const categoryProgress =
        await employeeMyTaskRepository.getCategoryTaskProgress({
            employee_id: employeeId,
            start_date: startDate,
            end_date: endDate,
        });

    return {
        month: selectedMonth,
        year: selectedYear,

        // Tasks created/scheduled in selected month
        task_summary: summary,

        // Tasks actually completed in selected month,
        // including tasks created in previous months
        completed_during_month: {
            count: completedDuringMonth.length,
            tasks: sanitizeEmployeeTasks(
                completedDuringMonth
            ),
        },

        daily_progress: dailyProgress,

        weekly_progress: weeklyProgress,

        category_progress: categoryProgress,
    };
};

/* ========================= Exports ========================= */

module.exports = {
    createEmployeeTask,

    getEmployeeTask,
    getEmployeeTasks,

    updateEmployeeTask,
    updateEmployeeTaskStatus,
    completeEmployeeTask,
    submitOverdueReason,
    getOverdueEmployeeTasks,

    deleteEmployeeTask,
    restoreEmployeeTask,
    forceDeleteEmployeeTask,
    getTrashEmployeeTasks,

    getMonthlyTaskProgress,
};
