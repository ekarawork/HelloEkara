
"use strict";

const {
    employeeMyTaskRepository,
} = require("../../repositories/index");

const adminNotificationService =
    require("../admin/notification.service");

/* =========================================================
   CONSTANTS
========================================================= */

const NOTIFICATION_TYPE = "EMPLOYEE_TASK_OVERDUE";

const REFERENCE_TYPE = "EMPLOYEE_TASK_OVERDUE";

/* =========================================================
   HELPERS
========================================================= */

// Get employee task details
const getTaskDetails = async (taskId) => {
    const task =
        await employeeMyTaskRepository.getEmployeeTaskDetailsById(
            taskId
        );

    if (!task) {
        throw new Error(
            "Employee task details not found."
        );
    }

    return task;
};

// Create notification safely
// Notification failure should not break the main workflow.
const createNotificationSafely = async (payload) => {
    try {
        if (!payload.user_id) {
            return null;
        }

        return await adminNotificationService.createNotification({
            user_id: payload.user_id,
            title: payload.title,
            message: payload.message,
            type: NOTIFICATION_TYPE,
            reference_type: REFERENCE_TYPE,
            reference_id: payload.reference_id,
        });
    } catch (error) {
        console.error(
            "Employee Task Overdue notification failed:",
            error
        );

        return null;
    }
};

// Create notifications for multiple users
const createNotificationsSafely = async (payload) => {
    try {
        const uniqueNotifications = [];
        const notifiedUsers = new Set();

        for (const item of payload) {
            if (
                !item.user_id ||
                notifiedUsers.has(Number(item.user_id))
            ) {
                continue;
            }

            notifiedUsers.add(Number(item.user_id));

            uniqueNotifications.push({
                user_id: item.user_id,
                title: item.title,
                message: item.message,
                type: NOTIFICATION_TYPE,
                reference_type: REFERENCE_TYPE,
                reference_id: item.reference_id,
            });
        }

        if (!uniqueNotifications.length) {
            return [];
        }

        return await adminNotificationService.createNotifications(
            uniqueNotifications
        );
    } catch (error) {
        console.error(
            "Employee Task Overdue multiple notifications failed:",
            error
        );

        return [];
    }
};

// Get employee full name
const getEmployeeName = (task) => {
    return [
        task.employee?.first_name,
        task.employee?.last_name,
    ]
        .filter(Boolean)
        .join(" ") || "An employee";
};

// Safely execute notification workflow
const runNotificationSafely = async (
    callback,
    fallback = null
) => {
    try {
        return await callback();
    } catch (error) {
        console.error(
            "Employee Task Overdue notification workflow failed:",
            error
        );

        return fallback;
    }
};

/* =========================================================
   1. TASK OVERDUE
   Task becomes overdue -> Notify Employee
========================================================= */

const notifyEmployeeTaskOverdue = async (taskId) => {
    return await runNotificationSafely(async () => {
        const task = await getTaskDetails(taskId);

        const employeeUserId =
            task.employee?.user_id;

        if (!employeeUserId) {
            return null;
        }

        return await createNotificationSafely({
            user_id: employeeUserId,
            title: "Task Overdue",
            message:
                `Your task "${task.title}" is overdue. Please submit a reason explaining why the task could not be completed on time.`,
            reference_id: task.id,
        });
    });
};
/* =========================================================
   2. OVERDUE REASON SUBMITTED
   Employee submits reason -> Notify Admin
========================================================= */

const notifyAdminOverdueReasonSubmitted = async (taskId) => {
    return await runNotificationSafely(async () => {
        const task = await getTaskDetails(taskId);

        const employeeName = getEmployeeName(task);

        const admins =
            await employeeMyTaskRepository.getTaskAdminUsers();

        const notifications = admins.map((admin) => ({
            user_id: admin.id,
            title: "Overdue Task Reason Submitted",
            message:
                `${employeeName} has submitted an overdue reason for task "${task.title}". Please review the reason.`,
            reference_id: task.id,
        }));

        return await createNotificationsSafely(
            notifications
        );
    }, []);
};

/* =========================================================
   3. OVERDUE REASON VALID
   Admin approves reason -> Notify Employee
========================================================= */

const notifyEmployeeOverdueReasonValid = async (taskId) => {
    return await runNotificationSafely(async () => {
        const task = await getTaskDetails(taskId);

        const employeeUserId =
            task.employee?.user_id;

        if (!employeeUserId) {
            return null;
        }

        const adminRemark =
            task.overdue_admin_remark
                ? ` Admin remark: ${task.overdue_admin_remark}`
                : "";

        return await createNotificationSafely({
            user_id: employeeUserId,
            title: "Overdue Reason Approved",
            message:
                `Your overdue reason for task "${task.title}" has been approved by the admin. This task will be exempted from the overdue performance penalty.${adminRemark}`,
            reference_id: task.id,
        });
    });
};

/* =========================================================
   4. OVERDUE REASON INVALID
   Admin rejects reason -> Notify Employee
========================================================= */

const notifyEmployeeOverdueReasonInvalid = async (taskId) => {
    return await runNotificationSafely(async () => {
        const task = await getTaskDetails(taskId);

        const employeeUserId =
            task.employee?.user_id;

        if (!employeeUserId) {
            return null;
        }

        const adminRemark =
            task.overdue_admin_remark
                ? ` Admin remark: ${task.overdue_admin_remark}`
                : "";

        return await createNotificationSafely({
            user_id: employeeUserId,
            title: "Overdue Reason Rejected",
            message:
                `Your overdue reason for task "${task.title}" has been marked as invalid by the admin. The task will continue to count as overdue in your performance.${adminRemark}`,
            reference_id: task.id,
        });
    });
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    notifyEmployeeTaskOverdue,
    notifyAdminOverdueReasonSubmitted,
    notifyEmployeeOverdueReasonValid,
    notifyEmployeeOverdueReasonInvalid,
};
