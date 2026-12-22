"use strict";

const {
    employeeTaskRepository,
} = require("../../repositories/index");

const ApiError = require("../../utils/ApiError");

const {
    sequelize,
    task: TaskModel,
    task_assignment: TaskAssignmentModel,
} = require("../../database/models");
const {
    notifyOverdueReasonSubmitted,
} = require("../admin/taskInAppNotification.service");
const {
    sendOverdueReasonSubmittedEmails,
} = require("../admin/taskNotification.service");
const logger = require("../../utils/winston.util");

/* =========================================================
   Constants
   ========================================================= */

const EMPLOYEE_ALLOWED_STATUS = [
    "TODO",
    "IN_PROGRESS",
    "IN_REVIEW",
    "COMPLETED",
];

const EMPLOYEE_ALLOWED_PROGRESS_MIN = 0;
const EMPLOYEE_ALLOWED_PROGRESS_MAX = 100;

/* =========================================================
   Helpers
   ========================================================= */

/**
 * Convert value into a positive integer.
 */
const toPositiveInteger = (value, fallback = null) => {
    const number = Number(value);

    if (!Number.isInteger(number) || number <= 0) {
        return fallback;
    }

    return number;
};

/**
 * Convert value into a valid pagination number.
 */
const normalizePagination = (page, limit) => {
    const normalizedPage = Math.max(
        1,
        toPositiveInteger(page, 1)
    );

    const normalizedLimit = Math.min(
        100,
        Math.max(
            1,
            toPositiveInteger(limit, 10)
        )
    );

    return {
        page: normalizedPage,
        limit: normalizedLimit,
    };
};

/**
 * Sanitize user object.
 */
const sanitizeUser = (user) => {
    if (!user) {
        return user;
    }

    const plainUser =
        typeof user.toJSON === "function"
            ? user.toJSON()
            : { ...user };

    delete plainUser.password;
    delete plainUser.reset_password_token;
    delete plainUser.reset_password_expires;

    return plainUser;
};

/**
 * Sanitize employee object.
 */
const sanitizeEmployee = (employee) => {
    if (!employee) {
        return employee;
    }

    const plainEmployee =
        typeof employee.toJSON === "function"
            ? employee.toJSON()
            : { ...employee };

    delete plainEmployee.password;
    delete plainEmployee.reset_password_token;
    delete plainEmployee.reset_password_expires;

    return plainEmployee;
};

/**
 * Sanitize task object and nested associations.
 */
const sanitizeTask = (taskData) => {
    if (!taskData) {
        return taskData;
    }

    const task =
        typeof taskData.toJSON === "function"
            ? taskData.toJSON()
            : { ...taskData };

    if (task.createdBy) {
        task.createdBy = sanitizeUser(task.createdBy);
    }

    if (task.updatedBy) {
        task.updatedBy = sanitizeUser(task.updatedBy);
    }

    if (Array.isArray(task.assignments)) {
        task.assignments = task.assignments.map((assignment) => {
            const sanitizedAssignment = {
                ...assignment,
            };

            if (sanitizedAssignment.employee) {
                sanitizedAssignment.employee = sanitizeEmployee(
                    sanitizedAssignment.employee
                );
            }

            if (sanitizedAssignment.assignedBy) {
                sanitizedAssignment.assignedBy = sanitizeUser(
                    sanitizedAssignment.assignedBy
                );
            }

            if (sanitizedAssignment.overdueReviewedBy) {
                sanitizedAssignment.overdueReviewedBy = sanitizeUser(
                    sanitizedAssignment.overdueReviewedBy
                );
            }

            return sanitizedAssignment;
        });
    }

    if (Array.isArray(task.messages)) {
        task.messages = task.messages.map((message) => {
            const sanitizedMessage = {
                ...message,
            };

            if (sanitizedMessage.sender) {
                sanitizedMessage.sender = sanitizeUser(
                    sanitizedMessage.sender
                );
            }

            if (Array.isArray(sanitizedMessage.attachments)) {
                sanitizedMessage.attachments =
                    sanitizedMessage.attachments.map((attachment) => {
                        const sanitizedAttachment = {
                            ...attachment,
                        };

                        if (sanitizedAttachment.uploadedBy) {
                            sanitizedAttachment.uploadedBy =
                                sanitizeUser(
                                    sanitizedAttachment.uploadedBy
                                );
                        }

                        return sanitizedAttachment;
                    });
            }

            return sanitizedMessage;
        });
    }

    if (Array.isArray(task.attachments)) {
        task.attachments = task.attachments.map((attachment) => {
            const sanitizedAttachment = {
                ...attachment,
            };

            if (sanitizedAttachment.uploadedBy) {
                sanitizedAttachment.uploadedBy = sanitizeUser(
                    sanitizedAttachment.uploadedBy
                );
            }

            return sanitizedAttachment;
        });
    }

    return task;
};

/**
 * Sanitize task rows.
 */
const sanitizeTasks = (tasks = []) => {
    return tasks.map(sanitizeTask);
};

/**
 * Validate employee ID.
 */
const validateEmployeeId = (employeeId) => {
    const normalizedEmployeeId = toPositiveInteger(
        employeeId
    );

    if (!normalizedEmployeeId) {
        throw new ApiError(
            401,
            "Authenticated employee is required."
        );
    }

    return normalizedEmployeeId;
};

/**
 * Validate task UUID.
 */
const validateTaskUuid = (taskUuid) => {
    if (
        !taskUuid ||
        typeof taskUuid !== "string" ||
        !taskUuid.trim()
    ) {
        throw new ApiError(
            400,
            "Task UUID is required."
        );
    }

    return taskUuid.trim();
};

/**
 * Validate employee task access.
 */
const getAssignedEmployeeTask = async (
    taskUuid,
    employeeId,
    options = {}
) => {
    const task = await employeeTaskRepository.getEmployeeTaskDetails(
        taskUuid,
        employeeId,
        options
    );

    if (!task) {
        throw new ApiError(
            404,
            "Task not found or you are not assigned to this task."
        );
    }

    return task;
};

/**
 * Validate employee status.
 */
const validateEmployeeStatus = (status) => {
    if (!EMPLOYEE_ALLOWED_STATUS.includes(status)) {
        throw new ApiError(
            403,
            "You are not allowed to set this task status."
        );
    }

    return status;
};

/**
 * Validate progress.
 */
const validateProgress = (progress) => {
    const normalizedProgress = Number(progress);

    if (
        !Number.isInteger(normalizedProgress) ||
        normalizedProgress < EMPLOYEE_ALLOWED_PROGRESS_MIN ||
        normalizedProgress > EMPLOYEE_ALLOWED_PROGRESS_MAX
    ) {
        throw new ApiError(
            400,
            "Progress must be an integer between 0 and 100."
        );
    }

    return normalizedProgress;
};

/**
 * Validate overdue reason.
 */
const validateOverdueReason = (reason) => {
    if (
        typeof reason !== "string" ||
        !reason.trim()
    ) {
        throw new ApiError(
            400,
            "Overdue reason is required."
        );
    }

    const normalizedReason = reason.trim();

    if (normalizedReason.length < 5) {
        throw new ApiError(
            400,
            "Overdue reason must contain at least 5 characters."
        );
    }

    if (normalizedReason.length > 5000) {
        throw new ApiError(
            400,
            "Overdue reason cannot exceed 5000 characters."
        );
    }

    return normalizedReason;
};


/* =========================================================
   Overall Task Summary
   ========================================================= */

/**
 * Recalculate parent task status and progress
 * using all individual employee assignments.
 */
const recalculateTaskSummary = async (
    taskId,
    transaction
) => {
    const assignments = await TaskAssignmentModel.findAll({
        where: {
            task_id: taskId,
        },
        attributes: [
            "id",
            "status",
            "progress",
        ],
        transaction,
        raw: true,
    });

    if (!assignments.length) {
        return;
    }

    const totalAssignments = assignments.length;

    const totalProgress = assignments.reduce(
        (sum, assignment) => {
            return sum + Number(assignment.progress || 0);
        },
        0
    );

    const overallProgress = Math.round(
        totalProgress / totalAssignments
    );

    const allCompleted = assignments.every(
        (assignment) => assignment.status === "COMPLETED"
    );

    let overallStatus = "TODO";

    if (allCompleted) {
        overallStatus = "COMPLETED";
    } else if (
        assignments.some(
            (assignment) => assignment.status === "OVERDUE"
        )
    ) {
        overallStatus = "OVERDUE";
    } else if (
        assignments.some(
            (assignment) => assignment.status === "IN_PROGRESS"
        )
    ) {
        overallStatus = "IN_PROGRESS";
    } else if (
        assignments.some(
            (assignment) => assignment.status === "IN_REVIEW"
        )
    ) {
        overallStatus = "IN_REVIEW";
    }

    await TaskModel.update(
        {
            status: overallStatus,
            progress: overallProgress,
            completed_at:
                overallStatus === "COMPLETED"
                    ? new Date()
                    : null,
        },
        {
            where: {
                id: taskId,
            },
            transaction,
        }
    );

    return {
        status: overallStatus,
        progress: overallProgress,
    };
};


/* =========================================================
   Get Employee Tasks
   ========================================================= */

/**
 * Get tasks assigned to logged-in employee.
 */
const getTasks = async ({
    employeeId,
    page = 1,
    limit = 10,
    search,
    status,
    priority,
    clientId,
    startDate,
    dueDate,
} = {}) => {
    const normalizedEmployeeId = validateEmployeeId(
        employeeId
    );

    const pagination = normalizePagination(
        page,
        limit
    );

    const result = await employeeTaskRepository.getEmployeeTasks({
        employeeId: normalizedEmployeeId,
        page: pagination.page,
        limit: pagination.limit,
        search: search?.trim() || undefined,
        status,
        priority,
        clientId: toPositiveInteger(clientId),
        startDate,
        dueDate,
    });

    return {
        rows: sanitizeTasks(result.rows),
        count: result.count,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
    };
};

/* =========================================================
   Get Employee Task Details
   ========================================================= */

/**
 * Get details of a task assigned to employee.
 */
const getTask = async (
    taskUuid,
    employeeId
) => {
    const normalizedTaskUuid = validateTaskUuid(
        taskUuid
    );

    const normalizedEmployeeId = validateEmployeeId(
        employeeId
    );

    const task = await getAssignedEmployeeTask(
        normalizedTaskUuid,
        normalizedEmployeeId
    );

    return sanitizeTask(task);
};


/* =========================================================
   Update Individual Assignment Status
   ========================================================= */

const updateTaskStatus = async (
    taskUuid,
    employeeId,
    status
) => {
    const normalizedTaskUuid = validateTaskUuid(taskUuid);
    const normalizedEmployeeId = validateEmployeeId(employeeId);
    const normalizedStatus = validateEmployeeStatus(status);

    const transaction = await sequelize.transaction();

    try {
        const taskData =
            await employeeTaskRepository.getEmployeeTaskDetails(
                normalizedTaskUuid,
                normalizedEmployeeId,
                {
                    transaction,
                    lock: transaction.LOCK.UPDATE,
                }
            );

        if (!taskData) {
            throw new ApiError(
                404,
                "Task not found or you are not assigned to this task."
            );
        }

        const assignment = taskData.assignments?.[0];

        if (!assignment) {
            throw new ApiError(
                404,
                "Employee task assignment not found."
            );
        }

        const currentStatus = assignment.status;

        const allowedTransitions = {
            TODO: ["IN_PROGRESS"],
            IN_PROGRESS: ["IN_REVIEW"],
            IN_REVIEW: ["COMPLETED"],
            OVERDUE: ["IN_PROGRESS", "IN_REVIEW", "COMPLETED"],
            COMPLETED: [],
        };

        if (
            currentStatus !== normalizedStatus &&
            !allowedTransitions[currentStatus]?.includes(normalizedStatus)
        ) {
            throw new ApiError(
                400,
                `Status cannot be changed from ${currentStatus} to ${normalizedStatus}.`
            );
        }

        const updateData = {};

        if (normalizedStatus === "COMPLETED") {
            updateData.progress = 100;
            updateData.completed_at = new Date();
        } else {
            updateData.completed_at = null;

            if (normalizedStatus === "IN_REVIEW") {
                updateData.progress = 100;
            }
        }

        const updatedCount =
            await employeeTaskRepository.updateTaskStatus(
                assignment.id,
                normalizedStatus,
                updateData,
                {
                    transaction,
                }
            );

        if (!updatedCount) {
            throw new ApiError(
                500,
                "Failed to update employee task status."
            );
        }

        await recalculateTaskSummary(
            taskData.id,
            transaction
        );

        await transaction.commit();

        const updatedTask =
            await employeeTaskRepository.getEmployeeTaskDetails(
                normalizedTaskUuid,
                normalizedEmployeeId
            );

        return sanitizeTask(updatedTask);
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error("Employee task status update failed", {
            taskUuid: normalizedTaskUuid,
            employeeId: normalizedEmployeeId,
            status: normalizedStatus,
            error: error.message,
        });

        throw error;
    }
};



/* =========================================================
   Update Individual Assignment Progress
   ========================================================= */

const updateTaskProgress = async (
    taskUuid,
    employeeId,
    progress
) => {
    const normalizedTaskUuid = validateTaskUuid(taskUuid);
    const normalizedEmployeeId = validateEmployeeId(employeeId);
    const normalizedProgress = validateProgress(progress);

    const transaction = await sequelize.transaction();

    try {
        const taskData =
            await employeeTaskRepository.getEmployeeTaskDetails(
                normalizedTaskUuid,
                normalizedEmployeeId,
                {
                    transaction,
                    lock: transaction.LOCK.UPDATE,
                }
            );

        if (!taskData) {
            throw new ApiError(
                404,
                "Task not found or you are not assigned to this task."
            );
        }

        const assignment = taskData.assignments?.[0];

        if (!assignment) {
            throw new ApiError(
                404,
                "Employee task assignment not found."
            );
        }

        if (
            !["IN_PROGRESS", "OVERDUE"].includes(assignment.status)
        ) {
            throw new ApiError(
                400,
                "Progress can only be updated while your assignment is IN_PROGRESS or OVERDUE."
            );
        }

        if (
            normalizedProgress < Number(assignment.progress || 0)
        ) {
            throw new ApiError(
                400,
                "Task progress cannot be decreased."
            );
        }

        const nextStatus =
            normalizedProgress === 100
                ? "IN_REVIEW"
                : assignment.status;

        const updateData = {
            progress: normalizedProgress,
        };

        if (normalizedProgress === 100) {
            updateData.status = nextStatus;
            updateData.completed_at = null;
        }

        const updatedCount =
            normalizedProgress === 100
                ? await employeeTaskRepository.updateTaskStatus(
                    assignment.id,
                    nextStatus,
                    updateData,
                    {
                        transaction,
                    }
                )
                : await employeeTaskRepository.updateTaskProgress(
                    assignment.id,
                    normalizedProgress,
                    {
                        transaction,
                    }
                );

        if (!updatedCount) {
            throw new ApiError(
                500,
                "Failed to update employee task progress."
            );
        }

        await recalculateTaskSummary(
            taskData.id,
            transaction
        );

        await transaction.commit();

        const updatedTask =
            await employeeTaskRepository.getEmployeeTaskDetails(
                normalizedTaskUuid,
                normalizedEmployeeId
            );

        return sanitizeTask(updatedTask);
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error("Employee task progress update failed", {
            taskUuid: normalizedTaskUuid,
            employeeId: normalizedEmployeeId,
            progress: normalizedProgress,
            error: error.message,
        });

        throw error;
    }
};


/**
 * Employee submits overdue reason for assigned task.
 */
const submitOverdueReason = async (
    taskUuid,
    employeeId,
    reason
) => {
    const normalizedTaskUuid = validateTaskUuid(
        taskUuid
    );

    const normalizedEmployeeId = validateEmployeeId(
        employeeId
    );

    const normalizedReason = validateOverdueReason(
        reason
    );

    const transaction = await sequelize.transaction();

    try {
        const task = await employeeTaskRepository.getEmployeeTaskDetails(
            normalizedTaskUuid,
            normalizedEmployeeId,
            {
                transaction,
                lock: transaction.LOCK.UPDATE,
            }
        );

        if (!task) {
            throw new ApiError(
                404,
                "Task not found or you are not assigned to this task."
            );
        }

        const assignment = task.assignments?.[0];

        if (!assignment) {
            throw new ApiError(
                404,
                "Employee task assignment not found."
            );
        }

        if (assignment.status !== "OVERDUE") {
            throw new ApiError(
                400,
                "Overdue reason can only be submitted for your overdue assignment."
            );
        }

        /*
         * Already pending for review.
         */
        if (
            assignment.overdue_review_status === "PENDING"
        ) {
            throw new ApiError(
                409,
                "Your overdue reason is already pending for admin review."
            );
        }

        /*
         * Already approved by admin.
         */
        if (
            assignment.overdue_review_status === "VALID"
        ) {
            throw new ApiError(
                409,
                "Your overdue reason has already been approved."
            );
        }

        /*
         * INVALID or NULL allows submission.
         * Previous review information is reset by repository.
         */
        const updatedCount =
            await employeeTaskRepository.submitOverdueReason(
                assignment.id,
                normalizedReason,
                new Date(),
                {
                    transaction,
                }
            );

        if (!updatedCount) {
            throw new ApiError(
                500,
                "Failed to submit overdue reason."
            );
        }

            await transaction.commit();

            const updatedTask =
                await employeeTaskRepository.getEmployeeTaskDetails(
                    normalizedTaskUuid,
                    normalizedEmployeeId
                );

            const submittedAssignment =
                updatedTask?.assignments?.[0];

            if (submittedAssignment) {
                await Promise.allSettled([
                    // Email notification to active admins
                    sendOverdueReasonSubmittedEmails(
                        updatedTask,
                        submittedAssignment
                    ),

                    // In-app notification to active admins
                    notifyOverdueReasonSubmitted(
                        updatedTask,
                        submittedAssignment
                    ),
                ]);
            }

            return sanitizeTask(updatedTask);
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error("Employee overdue reason submission failed", {
            taskUuid: normalizedTaskUuid,
            employeeId: normalizedEmployeeId,
            error: error.message,
        });

        throw error;
    }
};

/* =========================================================
   Task Summary
   ========================================================= */

/**
 * Get latest message of assigned task.
 */
const getLatestTaskMessage = async (
    taskUuid,
    employeeId
) => {
    const normalizedTaskUuid = validateTaskUuid(
        taskUuid
    );

    const normalizedEmployeeId = validateEmployeeId(
        employeeId
    );

    const task = await getAssignedEmployeeTask(
        normalizedTaskUuid,
        normalizedEmployeeId,
        {
            attributes: ["id", "uuid"],
        }
    );

    return employeeTaskRepository.getLatestTaskMessage(
        task.id
    );
};

/**
 * Count messages of assigned task.
 */
const countTaskMessages = async (
    taskUuid,
    employeeId
) => {
    const normalizedTaskUuid = validateTaskUuid(
        taskUuid
    );

    const normalizedEmployeeId = validateEmployeeId(
        employeeId
    );

    const task = await getAssignedEmployeeTask(
        normalizedTaskUuid,
        normalizedEmployeeId,
        {
            attributes: ["id", "uuid"],
        }
    );

    return employeeTaskRepository.countTaskMessages(
        task.id
    );
};

/* =========================================================
   Export
   ========================================================= */
module.exports = {
    EMPLOYEE_ALLOWED_STATUS,

    getTasks,
    getTask,

    updateTaskStatus,
    updateTaskProgress,
    submitOverdueReason,

    getLatestTaskMessage,
    countTaskMessages,

    sanitizeTask,
    sanitizeTasks,

    validateEmployeeId,
    validateTaskUuid,
    validateOverdueReason,
    getAssignedEmployeeTask,
        recalculateTaskSummary,
};