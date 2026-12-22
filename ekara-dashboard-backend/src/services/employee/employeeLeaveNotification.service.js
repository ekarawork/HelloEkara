
"use strict";

const {
    employeeLeaveRepository,
} = require("../../repositories/index");

const adminNotificationService =
    require("../admin/notification.service");

/* =========================================================
   CONSTANTS
========================================================= */

const NOTIFICATION_TYPE = "EMPLOYEE_LEAVE";

const REFERENCE_TYPE = "EMPLOYEE_LEAVE";

/* =========================================================
   HELPERS
========================================================= */

// Get leave details with employee information
const getLeaveDetails = async (leaveId) => {
    const leave =
        await employeeLeaveRepository.getEmployeeLeaveDetails(
            leaveId
        );

    if (!leave) {
        throw new Error(
            "Employee leave details not found."
        );
    }

    return leave;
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
            "Employee Leave notification creation failed:",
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
            "Employee Leave multiple notifications creation failed:",
            error
        );

        return [];
    }
};

// Format date for notification messages
const formatLeaveDate = (date) => {
    if (!date) {
        return "";
    }

    return new Date(`${date}T00:00:00`).toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
            timeZone: "Asia/Kolkata",
        }
    );
};

// Get leave duration label
const getLeaveDurationLabel = (leave) => {
    if (leave.duration_type === "FULL_DAY") {
        return `${leave.total_days} day(s)`;
    }

    if (leave.duration_type === "HALF_DAY") {
        return `Half day (${leave.half_day_session})`;
    }

    if (leave.duration_type === "HOURLY") {
        return `${leave.hours} hour(s) (${leave.start_time} - ${leave.end_time})`;
    }

    return "Leave";
};

/* =========================================================
   1. NEW LEAVE REQUEST
   Employee applies -> Notify Admin
========================================================= */

const notifyAdminNewLeaveRequest = async (leaveId) => {
    const leave = await getLeaveDetails(leaveId);

    const employeeName = [
        leave.employee?.first_name,
        leave.employee?.last_name,
    ]
        .filter(Boolean)
        .join(" ");

    const startDate = formatLeaveDate(
        leave.start_date
    );

    const endDate = formatLeaveDate(
        leave.end_date
    );

    const duration = getLeaveDurationLabel(leave);

    const notifications = [];

    /*
     * Admin notification recipients should be
     * provided by the repository.
     *
     * Each admin record must contain user_id.
     */

    const admins =
        await employeeLeaveRepository.getLeaveAdminUsers();

    for (const admin of admins) {
        notifications.push({
            user_id: admin.id,

            title: "New Employee Leave Request",

            message:
                `${employeeName || "An employee"} has requested ${leave.leave_type} leave from ${startDate} to ${endDate} (${duration}). Please review the request.`,

            reference_id: leave.id,
        });
    }

    return await createNotificationsSafely(
        notifications
    );
};

/* =========================================================
   2. LEAVE APPROVED
   Admin approves -> Notify Employee
========================================================= */

const notifyEmployeeLeaveApproved = async (leaveId) => {
    const leave = await getLeaveDetails(leaveId);

    const employeeUserId =
        leave.employee?.user_id;

    if (!employeeUserId) {
        return null;
    }

    const startDate = formatLeaveDate(
        leave.start_date
    );

    const endDate = formatLeaveDate(
        leave.end_date
    );

    const duration = getLeaveDurationLabel(leave);

    return await createNotificationSafely({
        user_id: employeeUserId,

        title: "Leave Request Approved",

        message:
            `Your ${leave.leave_type} leave request from ${startDate} to ${endDate} (${duration}) has been approved by the admin.`,

        reference_id: leave.id,
    });
};

/* =========================================================
   3. LEAVE REJECTED
   Admin rejects -> Notify Employee
========================================================= */

const notifyEmployeeLeaveRejected = async (leaveId) => {
    const leave = await getLeaveDetails(leaveId);

    const employeeUserId =
        leave.employee?.user_id;

    if (!employeeUserId) {
        return null;
    }

    const startDate = formatLeaveDate(
        leave.start_date
    );

    const endDate = formatLeaveDate(
        leave.end_date
    );

    const duration = getLeaveDurationLabel(leave);

    const rejectionReason =
        leave.admin_remarks
            ? ` Reason: ${leave.admin_remarks}`
            : "";

    return await createNotificationSafely({
        user_id: employeeUserId,

        title: "Leave Request Rejected",

        message:
            `Your ${leave.leave_type} leave request from ${startDate} to ${endDate} (${duration}) has been rejected by the admin.${rejectionReason}`,

        reference_id: leave.id,
    });
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    notifyAdminNewLeaveRequest,
    notifyEmployeeLeaveApproved,
    notifyEmployeeLeaveRejected,
};
