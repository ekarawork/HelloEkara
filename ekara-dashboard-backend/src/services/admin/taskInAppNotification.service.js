
"use strict";

const {
    adminTaskRepository,
    adminNotificationRepository,
} = require("../../repositories/index");

const {
    createNotification,
    createNotifications,
} = require("./notification.service");

const logger = require("../../utils/winston.util");

/* =========================================================
   CONSTANTS
========================================================= */

const NOTIFICATION_TYPE = "TASK";

const REFERENCE_TYPE = "TASK";

/* =========================================================
   HELPERS
========================================================= */

// Get task reference ID
const getTaskReferenceId = (taskData) => {
    return taskData?.id || null;
};

// Get task title
const getTaskTitle = (taskData) => {
    return taskData?.title || "Task";
};

// Get employee user IDs
const getEmployeeUserIds = (taskData) => {
    const assignments =
        taskData?.assignments || [];

    return [
        ...new Set(
            assignments
                .map(
                    (assignment) =>
                        Number(
                            assignment?.employee?.user_id
                        )
                )
                .filter(
                    (userId) =>
                        Number.isInteger(userId) &&
                        userId > 0
                )
        ),
    ];
};

// Get assignment employee user ID
const getAssignmentEmployeeUserId = (
    assignment
) => {
    const userId =
        Number(assignment?.employee?.user_id);

    return (
        Number.isInteger(userId) &&
        userId > 0
    )
        ? userId
        : null;
};

// Create notification safely
const createNotificationSafely = async (
    payload
) => {
    try {
        if (!payload?.user_id) {
            return null;
        }

        return await createNotification({
            ...payload,
            type: NOTIFICATION_TYPE,
            reference_type: REFERENCE_TYPE,
        });
    } catch (error) {
        logger.error(
            `Task notification failed for user ${payload.user_id}: ${error.message}`
        );

        return null;
    }
};

// Create multiple notifications safely
const createNotificationsSafely = async (
    payload
) => {
    try {
        if (
            !Array.isArray(payload) ||
            payload.length === 0
        ) {
            return [];
        }

        return await createNotifications(
            payload.map((item) => ({
                ...item,
                type: NOTIFICATION_TYPE,
                reference_type: REFERENCE_TYPE,
            }))
        );
    } catch (error) {
        logger.error(
            `Bulk task notification failed: ${error.message}`
        );

        return [];
    }
};

// Notify assigned employees
const notifyAssignedEmployees = async (
    taskData,
    {
        title,
        message,
    }
) => {
    try {
        if (!taskData) {
            return;
        }

        const userIds =
            getEmployeeUserIds(taskData);

        if (userIds.length === 0) {
            return;
        }

        const referenceId =
            getTaskReferenceId(taskData);

        await createNotificationsSafely(
            userIds.map((userId) => ({
                user_id: userId,
                title,
                message,
                reference_id: referenceId,
            }))
        );
    } catch (error) {
        logger.error(
            `Assigned employee notification error: ${error.message}`
        );
    }
};

// Notify all active admins
const notifyAllAdmins = async (
    payload
) => {
    try {
        const admins =
            await adminNotificationRepository.getActiveAdminUsers();

        if (!admins?.length) {
            return;
        }

        const notifications =
            admins.map((admin) => ({
                user_id: admin.id,
                title: payload.title,
                message: payload.message,
                type: NOTIFICATION_TYPE,
                reference_type: REFERENCE_TYPE,
                reference_id: payload.reference_id || null,
            }));

        await createNotificationsSafely(
            notifications
        );
    } catch (error) {
        logger.error(
            `Admin task notification error: ${error.message}`
        );
    }
};

/* =========================================================
   TASK CREATED
========================================================= */

const notifyTaskCreated = async (
    taskData
) => {
    await notifyAssignedEmployees(
        taskData,
        {
            title: "New Task Assigned",
            message:
                `A new task "${getTaskTitle(taskData)}" has been assigned to you.`,
        }
    );
};

/* =========================================================
   TASK UPDATED
========================================================= */

const notifyTaskUpdated = async (
    taskData
) => {
    await notifyAssignedEmployees(
        taskData,
        {
            title: "Task Updated",
            message:
                `The task "${getTaskTitle(taskData)}" has been updated by admin. Please review the latest details.`,
        }
    );
};

/* =========================================================
   TASK STATUS UPDATED
========================================================= */

const notifyTaskStatusUpdated = async (
    taskData,
    previousStatus
) => {
    if (!taskData) {
        return;
    }

    await notifyAssignedEmployees(
        taskData,
        {
            title: "Task Status Updated",
            message:
                `The status of task "${getTaskTitle(taskData)}" has changed from ${previousStatus || "previous status"} to ${taskData.status}.`,
        }
    );
};

/* =========================================================
   TASK OVERDUE
========================================================= */

const notifyTaskOverdue = async (
    taskData
) => {
    await notifyAssignedEmployees(
        taskData,
        {
            title: "Task Overdue",
            message:
                `The task "${getTaskTitle(taskData)}" is now overdue. Please review and update your task.`,
        }
    );
};

/* =========================================================
   OVERDUE REASON SUBMITTED
========================================================= */

const notifyOverdueReasonSubmitted = async (
    taskData,
    assignment
) => {
    if (!taskData || !assignment) {
        return;
    }

    const employeeName =
        `${assignment.employee?.first_name || ""} ${assignment.employee?.last_name || ""}`.trim() ||
        "An employee";

    await notifyAllAdmins({
        title: "Overdue Reason Submitted",
        message:
            `${employeeName} has submitted an overdue reason for task "${getTaskTitle(taskData)}". Please review it.`,
        reference_id: getTaskReferenceId(taskData),
    });
};

/* =========================================================
   OVERDUE REASON REVIEWED
========================================================= */

const notifyOverdueReasonReviewed = async (
    taskData,
    assignment
) => {
    if (!taskData || !assignment) {
        return;
    }

    const userId =
        getAssignmentEmployeeUserId(assignment);

    if (!userId) {
        return;
    }

    const reviewStatus =
        assignment.overdue_review_status;

    const isValid =
        reviewStatus === "VALID";

    await createNotificationSafely({
        user_id: userId,
        title: isValid
            ? "Overdue Reason Approved"
            : "Overdue Reason Rejected",
        message: isValid
            ? `Your overdue reason for task "${getTaskTitle(taskData)}" has been marked as valid by admin.`
            : `Your overdue reason for task "${getTaskTitle(taskData)}" has been marked as invalid by admin. Please check the admin remark.`,
        reference_id: getTaskReferenceId(taskData),
    });
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    notifyTaskCreated,
    notifyTaskUpdated,
    notifyTaskStatusUpdated,
    notifyTaskOverdue,
    notifyOverdueReasonSubmitted,
    notifyOverdueReasonReviewed,
};
