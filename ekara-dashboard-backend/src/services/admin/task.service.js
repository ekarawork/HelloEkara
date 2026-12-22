"use strict";

const { adminTaskRepository, } = require("../../repositories/index");
const ApiError = require("../../utils/ApiError");
const { sequelize, } = require("../../database/models");
const { sendNewTaskEmails, } = require("./taskNotification.service");
const {
    notifyTaskCreated,
    notifyTaskUpdated,
    notifyOverdueReasonReviewed,
} = require("./taskInAppNotification.service");
const logger = require("../../utils/winston.util");

/* ========================= Helpers ========================= */
const sanitizeTask = (taskData) => {
    if (!taskData) {
        return null;
    }
    const data = typeof taskData.toJSON === "function" ? taskData.toJSON() : { ...taskData };
    if (data.createdBy) {
        delete data.createdBy.password;
    }
    if (data.updatedBy) {
        delete data.updatedBy.password;
    }
    if (data.assignments) {
        data.assignments = data.assignments.map((assignment) => {
            const assignmentData = typeof assignment.toJSON === "function" ? assignment.toJSON() : { ...assignment };
            if (assignmentData.assignedBy) {
                delete assignmentData.assignedBy.password;
            }
            if (assignmentData.employee) {
                delete assignmentData.employee.password;
            }
            if (assignmentData.overdueReviewedBy) {
                delete assignmentData.overdueReviewedBy.password;
            }
            return assignmentData;
        });
    }
    if (data.messages) {
        data.messages = data.messages.map((message) => {
            const messageData = typeof message.toJSON === "function" ? message.toJSON() : { ...message };
            if (messageData.sender) {
                delete messageData.sender.password;
            }
            return messageData;
        });
    }
    if (data.attachments) {
        data.attachments = data.attachments.map((attachment) => {
            const attachmentData = typeof attachment.toJSON === "function" ? attachment.toJSON() : { ...attachment };
            if (attachmentData.uploadedBy) {
                delete attachmentData.uploadedBy.password;
            }
            return attachmentData;
        });
    }
    return data;
};

/* ========================= Task Code ========================= */
const generateTaskCode = async (transaction) => {
    let taskCode;
    let lastTask = null;
    try {
        const result = await adminTaskRepository.getTasks({ page: 1, limit: 1, search: "" });
        if (result && result.rows && result.rows.length > 0) {
            lastTask = result.rows[0];
        }
    } catch (error) {
        logger.error(`Failed to get last task code: ${error.message}`);
    }
    if (lastTask && lastTask.task_code) {
        const match = lastTask.task_code.match(/^TASK-(\d+)$/);
        if (match) {
            const nextNumber = parseInt(match[1], 10) + 1;
            taskCode = `TASK-${String(nextNumber).padStart(6, "0")}`;
        }
    }
    if (!taskCode) {
        taskCode = "TASK-000001";
    }
    let existingTask = await adminTaskRepository.findByTaskCode(taskCode, { paranoid: false, transaction });
    while (existingTask) {
        const match = taskCode.match(/^TASK-(\d+)$/);
        const nextNumber = match ? parseInt(match[1], 10) + 1 : 1;
        taskCode = `TASK-${String(nextNumber).padStart(6, "0")}`;
        existingTask = await adminTaskRepository.findByTaskCode(taskCode, { paranoid: false, transaction });
    }
    return taskCode;
};

/* ========================= Validate Client ========================= */
const validateClient = async (clientId, transaction) => {
    if (!clientId) {
        throw new ApiError(400, "Client is required.");
    }
    const client = await adminTaskRepository.findClientById(clientId, { transaction });
    if (!client) {
        throw new ApiError(404, "Client not found.");
    }
    return client;
};

/* ========================= Validate Employee ========================= */
const validateEmployees = async (employeeIds, transaction) => {
    if (!Array.isArray(employeeIds) || employeeIds.length === 0) {
        throw new ApiError(400, "At least one employee must be assigned to the task.");
    }
    const uniqueEmployeeIds = [...new Set(employeeIds.map((id) => Number(id)))];
    if (uniqueEmployeeIds.length !== employeeIds.length) {
        throw new ApiError(400, "The same employee cannot be assigned more than once.");
    }
    const employees = [];
    for (const employeeId of uniqueEmployeeIds) {
        const employee = await adminTaskRepository.findEmployeeById(employeeId, { transaction });
        if (!employee) {
            throw new ApiError(404, `Employee with ID ${employeeId} not found.`);
        }
        if (employee.status !== "ACTIVE") {
            throw new ApiError(400, `Employee with ID ${employeeId} is inactive and cannot be assigned to a task.`);
        }
        employees.push(employee);
    }
    return employees;
};


/* ========================= Task Assignment Workflow Helpers ========================= */

// Lock parent task first to serialize updates from different employees/admins.
const lockTaskForWorkflow = async (taskId, transaction) => {
    const taskData = await adminTaskRepository.findById(taskId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
    });

    if (!taskData) {
        throw new ApiError(404, "Task not found.");
    }

    return taskData;
};

// Recalculate parent task status and progress from individual assignments.
const recalculateTaskSummary = async (taskData, transaction, userId = null) => {
    const assignments = await adminTaskRepository.getAssignmentStatuses(
        taskData.id,
        { transaction }
    );

    if (!assignments.length) {
        throw new ApiError(
            400,
            "A task must have at least one employee assignment."
        );
    }

    const statuses = assignments.map((item) => item.status);

    const totalProgress = assignments.reduce(
        (sum, item) => sum + Number(item.progress || 0),
        0
    );

    const progress = Math.round(
        totalProgress / assignments.length
    );

    let status = "TODO";

    if (statuses.every((item) => item === "COMPLETED")) {
        status = "COMPLETED";
    } else if (statuses.includes("OVERDUE")) {
        status = "OVERDUE";
    } else if (statuses.includes("IN_PROGRESS")) {
        status = "IN_PROGRESS";
    } else if (statuses.includes("IN_REVIEW")) {
        status = "IN_REVIEW";
    }

    const updatePayload = {
        status,
        progress,
        completed_at:
            status === "COMPLETED"
                ? (taskData.completed_at || new Date())
                : null,
    };

    if (userId) {
        updatePayload.updated_by = userId;
    }

    await taskData.update(updatePayload, {
        transaction,
    });

    return taskData;
};

// Only untouched TODO assignments can be removed.
const ensureAssignmentCanBeRemoved = (assignment) => {
    if (assignment.status !== "TODO") {
        throw new ApiError(
            400,
            "Only TODO assignments can be removed. Employee work history must be preserved."
        );
    }

    if (
        assignment.overdue_reason ||
        assignment.overdue_reason_submitted_at ||
        assignment.overdue_review_status ||
        assignment.overdue_reviewed_by ||
        assignment.overdue_reviewed_at
    ) {
        throw new ApiError(
            400,
            "This assignment contains overdue review history and cannot be removed."
        );
    }

    if (Number(assignment.progress || 0) !== 0 || assignment.completed_at) {
        throw new ApiError(
            400,
            "An assignment with progress or completion history cannot be removed."
        );
    }
};

/* ========================= Create Task ========================= */
const createTask = async (payload, userId) => {
    const transaction = await sequelize.transaction();

    try {
        await validateClient(payload.client_id, transaction);
        await validateEmployees(payload.employee_ids, transaction);

        const taskCode = await generateTaskCode(transaction);

        const taskData = {
            task_code: taskCode,
            title: payload.title,
            description: payload.description || null,
            client_id: payload.client_id,
            priority: payload.priority || "MEDIUM",

            // Parent status/progress are system-managed.
            status: "TODO",
            progress: 0,
            completed_at: null,

            start_date: payload.start_date || null,
            due_date: payload.due_date || null,
            estimated_hours: payload.estimated_hours || null,

            created_by: userId,
            updated_by: userId,
        };

        const createdTask = await adminTaskRepository.createTask(
            taskData,
            transaction
        );

        for (const employeeId of payload.employee_ids) {
            await adminTaskRepository.createTaskAssignment(
                {
                    task_id: createdTask.id,
                    employee_id: employeeId,
                    assigned_by: userId,
                    status: "TODO",
                    progress: 0,
                    completed_at: null,
                },
                transaction
            );
        }

        await transaction.commit();

        const taskDetails = await adminTaskRepository.getTaskDetails(
            createdTask.uuid
        );

        await Promise.allSettled([
            sendNewTaskEmails(taskDetails),
            notifyTaskCreated(taskDetails),
        ]);

        return sanitizeTask(taskDetails);
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

/* ========================= Create Monthly Tasks ========================= */
const createMonthlyTasks = async (payload, userId) => {
    const transaction = await sequelize.transaction();

    try {
        // Validate common client and employees once.
        await validateClient(payload.client_id, transaction);
        await validateEmployees(payload.employee_ids, transaction);

        const createdTaskUuids = [];

        // Create all tasks within one transaction.
        for (const item of payload.tasks) {
            const taskCode = await generateTaskCode(transaction);

            const taskData = {
                task_code: taskCode,
                title: item.title,
                description: item.description || null,
                client_id: payload.client_id,
                priority: item.priority || "MEDIUM",

                // Parent status/progress are system-managed.
                status: "TODO",
                progress: 0,
                completed_at: null,

                start_date: item.start_date || null,
                due_date: item.due_date || null,
                estimated_hours: item.estimated_hours || null,

                created_by: userId,
                updated_by: userId,
            };

            const createdTask = await adminTaskRepository.createTask(
                taskData,
                transaction
            );

            // Assign all selected employees to each task.
            for (const employeeId of payload.employee_ids) {
                await adminTaskRepository.createTaskAssignment(
                    {
                        task_id: createdTask.id,
                        employee_id: employeeId,
                        assigned_by: userId,
                        status: "TODO",
                        progress: 0,
                        completed_at: null,
                    },
                    transaction
                );
            }

            createdTaskUuids.push(createdTask.uuid);
        }

        // Commit all tasks together.
        await transaction.commit();

        // Fetch complete task details after commit.
        const taskDetailsList = await Promise.all(
            createdTaskUuids.map((uuid) =>
                adminTaskRepository.getTaskDetails(uuid)
            )
        );

        const validTasks = taskDetailsList.filter(Boolean);

        // Send notifications after successful database commit.
        await Promise.allSettled(
            validTasks.flatMap((taskDetails) => [
                sendNewTaskEmails(taskDetails),
                notifyTaskCreated(taskDetails),
            ])
        );

        return validTasks.map((taskDetails) =>
            sanitizeTask(taskDetails)
        );

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

/* ========================= Get Task ========================= */
const getTask = async (uuid) => {
    const task = await adminTaskRepository.getTaskDetails(uuid);
    if (!task) {
        throw new ApiError(404, "Task not found.");
    }
    return sanitizeTask(task);
};

/* ========================= Get Tasks ========================= */
const getTasks = async (query) => {
    const result = await adminTaskRepository.getTasks(query);
    result.rows = result.rows.map((task) => sanitizeTask(task));
    return result;
};


/* ========================= Update Task ========================= */
const updateTask = async (uuid, payload, userId) => {
    const transaction = await sequelize.transaction();

    try {
        const task = await adminTaskRepository.findByUuid(uuid, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!task) {
            throw new ApiError(404, "Task not found.");
        }

        if (payload.client_id !== undefined) {
            await validateClient(payload.client_id, transaction);
        }

        if (payload.employee_ids !== undefined) {
            await validateEmployees(payload.employee_ids, transaction);

            if (payload.employee_ids.length === 0) {
                throw new ApiError(
                    400,
                    "A task must have at least one assigned employee."
                );
            }
        }

        const {
            employee_ids,
            status,
            progress,
            completed_at,
            ...metadata
        } = payload;

        // Only task metadata can be edited by admin.
        const allowedTaskFields = [
            "title",
            "description",
            "client_id",
            "priority",
            "start_date",
            "due_date",
            "estimated_hours",
        ];

        const taskPayload = {
            updated_by: userId,
        };

        for (const field of allowedTaskFields) {
            if (metadata[field] !== undefined) {
                taskPayload[field] = metadata[field];
            }
        }

        await adminTaskRepository.updateTask(
            task,
            taskPayload,
            transaction
        );

        if (employee_ids !== undefined) {
            const existingAssignments =
                await adminTaskRepository.getTaskAssignments(
                    task.id,
                    { transaction }
                );

            const existingEmployeeIds = existingAssignments.map(
                (assignment) => Number(assignment.employee_id)
            );

            const newEmployeeIds = [
                ...new Set(employee_ids.map(Number)),
            ];

            if (newEmployeeIds.length !== employee_ids.length) {
                throw new ApiError(
                    400,
                    "The same employee cannot be assigned more than once."
                );
            }

            // Remove only untouched assignments.
            for (const assignment of existingAssignments) {
                const employeeId = Number(assignment.employee_id);

                if (!newEmployeeIds.includes(employeeId)) {
                    ensureAssignmentCanBeRemoved(assignment);

                    await adminTaskRepository.deleteTaskAssignment(
                        assignment,
                        transaction
                    );
                }
            }

            // Add new employees with fresh individual workflow.
            for (const employeeId of newEmployeeIds) {
                if (!existingEmployeeIds.includes(employeeId)) {
                    await adminTaskRepository.createTaskAssignment(
                        {
                            task_id: task.id,
                            employee_id: employeeId,
                            assigned_by: userId,
                            status: "TODO",
                            progress: 0,
                            completed_at: null,
                        },
                        transaction
                    );
                }
            }

            await recalculateTaskSummary(
                task,
                transaction,
                userId
            );
        }

        await transaction.commit();

        const updatedTask = await adminTaskRepository.getTaskDetails(uuid);

        await notifyTaskUpdated(updatedTask);

        return sanitizeTask(updatedTask);
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};


/* ========================= Update Task Priority ========================= */
const updateTaskPriority = async (uuid, priority, userId) => {
    const transaction = await sequelize.transaction();
    try {
        const task = await adminTaskRepository.updateTaskPriority(uuid, priority, userId, transaction);
        if (!task) throw new ApiError(404, "Task not found.");
        await transaction.commit();

        const updatedTask =
            await adminTaskRepository.getTaskDetails(uuid);

        await notifyTaskUpdated(updatedTask);

        return sanitizeTask(updatedTask);
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        logger.error(error);
        throw error;
    }
};



/* ========================= Delete Task ========================= */
const deleteTask = async (uuid) => {
    const transaction = await sequelize.transaction();
    try {
        const task = await adminTaskRepository.findByUuid(uuid, { transaction });
        if (!task) throw new ApiError(404, "Task not found.");
        await adminTaskRepository.deleteTask(task, transaction);
        await transaction.commit();
        return true;
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        logger.error(error);
        throw error;
    }
};

/* ========================= Restore Task ========================= */
const restoreTask = async (uuid, userId) => {
    const transaction = await sequelize.transaction();
    try {
        const task = await adminTaskRepository.restoreTask(uuid, userId, transaction);
        if (!task) throw new ApiError(404, "Deleted task not found.");
        await transaction.commit();
        return sanitizeTask(task);
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        logger.error(error);
        throw error;
    }
};

/* ========================= Force Delete Task ========================= */
const forceDeleteTask = async (uuid) => {
    const task = await adminTaskRepository.findDeletedByUuid(uuid);
    if (!task) throw new ApiError(404, "Task not found.");
    if (!task.deleted_at) throw new ApiError(400, "Task must be soft deleted before force delete.");
    const transaction = await sequelize.transaction();
    try {
        await adminTaskRepository.forceDeleteTask(task, transaction);
        await transaction.commit();
        return true;
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        logger.error(error);
        throw error;
    }
};

/* ========================= Get Trash Tasks ========================= */
const getTrashTasks = async (query) => {
    const result = await adminTaskRepository.getTrashTasks(query);
    result.rows = result.rows.map((task) => sanitizeTask(task));
    return result;
};

/* ========================= Validate Employee ========================= */
const validateEmployee = async (employeeId, transaction) => {
    const employeeData = await adminTaskRepository.findEmployeeById(employeeId, { transaction });
    if (!employeeData) throw new ApiError(404, "Employee not found.");
    if (employeeData.status && employeeData.status !== "ACTIVE") {
        throw new ApiError(400, "Only active employees can be assigned to a task.");
    }
    return employeeData;
};

/* ========================= Validate Overdue Review ========================= */
const validateOverdueReview = (reviewStatus, adminRemark) => {
    if (!["VALID", "INVALID"].includes(reviewStatus)) {
        throw new ApiError(400, "Review status must be VALID or INVALID.");
    }
    if (adminRemark !== undefined && adminRemark !== null && typeof adminRemark !== "string") {
        throw new ApiError(400, "Admin remark must be a string.");
    }
    const normalizedRemark = typeof adminRemark === "string" ? adminRemark.trim() : null;
    if (reviewStatus === "INVALID" && !normalizedRemark) {
        throw new ApiError(400, "Admin remark is required when rejecting an overdue reason.");
    }
    if (normalizedRemark && normalizedRemark.length > 5000) {
        throw new ApiError(400, "Admin remark cannot exceed 5000 characters.");
    }
    return normalizedRemark || null;
};


/* ========================= Add Task Assignment ========================= */
const addTaskAssignment = async (uuid, employeeId, userId) => {
    const transaction = await sequelize.transaction();

    try {
        const task = await adminTaskRepository.findByUuid(uuid, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!task) {
            throw new ApiError(404, "Task not found.");
        }

        await validateEmployee(employeeId, transaction);

        const existingAssignment =
            await adminTaskRepository.findTaskEmployeeAssignment(
                task.id,
                employeeId,
                { transaction }
            );

        if (existingAssignment) {
            throw new ApiError(
                409,
                "Employee is already assigned to this task."
            );
        }

        await adminTaskRepository.createTaskAssignment(
            {
                task_id: task.id,
                employee_id: employeeId,
                assigned_by: userId,
                status: "TODO",
                progress: 0,
                completed_at: null,
            },
            transaction
        );

        await recalculateTaskSummary(
            task,
            transaction,
            userId
        );

        await transaction.commit();

        const updatedTask = await adminTaskRepository.getTaskDetails(uuid);

        await notifyTaskCreated(updatedTask);

        const newAssignment = updatedTask?.assignments?.find(
            (item) =>
                Number(item.employee_id) === Number(employeeId)
        );

        return newAssignment || null;
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};


/* ========================= Remove Task Assignment ========================= */
const removeTaskAssignment = async (uuid, employeeId) => {
    const transaction = await sequelize.transaction();

    try {
        const task = await adminTaskRepository.findByUuid(uuid, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!task) {
            throw new ApiError(404, "Task not found.");
        }

        const assignment =
            await adminTaskRepository.findTaskEmployeeAssignment(
                task.id,
                employeeId,
                {
                    transaction,
                    lock: transaction.LOCK.UPDATE,
                }
            );

        if (!assignment) {
            throw new ApiError(404, "Task assignment not found.");
        }

        ensureAssignmentCanBeRemoved(assignment);

        const assignments =
            await adminTaskRepository.getTaskAssignments(
                task.id,
                { transaction }
            );

        if (assignments.length <= 1) {
            throw new ApiError(
                400,
                "A task must have at least one assigned employee."
            );
        }

        await adminTaskRepository.deleteTaskAssignment(
            assignment,
            transaction
        );

        await recalculateTaskSummary(
            task,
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



/* ========================= Get Task Assignments ========================= */
const getTaskAssignments = async (uuid) => {
    const task = await adminTaskRepository.findByUuid(uuid);
    if (!task) {
        throw new ApiError(404, "Task not found.");
    }
    return adminTaskRepository.getTaskAssignments(task.id);
};

/* ========================= Review Overdue Reason ========================= */
const reviewOverdueReason = async (uuid, assignmentId, payload, userId) => {
    const transaction = await sequelize.transaction();
    try {
        const normalizedRemark = validateOverdueReview(payload.review_status, payload.admin_remark);
        const task = await adminTaskRepository.findByUuid(uuid, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!task) {
            throw new ApiError(404, "Task not found.");
        }
        const assignment = await adminTaskRepository.findAssignmentById(assignmentId, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!assignment || Number(assignment.task_id) !== Number(task.id)) {
            throw new ApiError(404, "Task assignment not found.");
        }
        if (!assignment.overdue_reason) {
            throw new ApiError(400, "Employee has not submitted an overdue reason.");
        }
        if (assignment.overdue_review_status !== "PENDING") {
            throw new ApiError(400, "Only pending overdue reasons can be reviewed.");
        }
        const updatedAssignment = await adminTaskRepository.reviewOverdueReason(
            assignment.id,
            {
                reviewStatus: payload.review_status,
                adminRemark: normalizedRemark,
                reviewedBy: userId,
                reviewedAt: new Date(),
            },
            transaction
        );
        if (!updatedAssignment) {
            throw new ApiError(500, "Failed to review overdue reason.");
        }
        await transaction.commit();
        const updatedAssignments =
            await adminTaskRepository.getTaskAssignments(
                task.id
            );

        const reviewedAssignment =
            updatedAssignments.find(
                (item) =>
                    Number(item.id) ===
                    Number(assignmentId)
            );

        const taskDetails =
            await adminTaskRepository.getTaskDetails(uuid);

        if (reviewedAssignment) {
            await notifyOverdueReasonReviewed(
                taskDetails,
                reviewedAssignment
            );
        }

        return reviewedAssignment;
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }
        logger.error(error);
        throw error;
    }
};

module.exports = {
    createTask,
    createMonthlyTasks,
    getTask,
    getTasks,
    updateTask,
    updateTaskPriority,
    deleteTask,
    restoreTask,
    forceDeleteTask,
    getTrashTasks,
    addTaskAssignment,
    removeTaskAssignment,
    getTaskAssignments,
    reviewOverdueReason,
};