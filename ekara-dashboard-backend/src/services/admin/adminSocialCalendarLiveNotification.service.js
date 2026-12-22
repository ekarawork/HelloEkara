
"use strict";

const {
    adminSocialCalendarLiveRepository,
    adminNotificationRepository,
} = require("../../repositories/index");

const adminNotificationService =
    require("./notification.service");

/* =========================================================
   CONSTANTS
========================================================= */

const NOTIFICATION_TYPE = "SOCIAL_CALENDAR";

const REFERENCE_TYPE = "SOCIAL_CALENDAR_LIVE";

/* =========================================================
   HELPERS
========================================================= */

// Get live details with employee information
const getLiveDetails = async (liveId) => {
    const live =
        await adminSocialCalendarLiveRepository
            .getSocialCalendarLiveDetails(liveId);

    if (!live) {
        throw new Error(
            "Social Calendar Live details not found."
        );
    }

    return live;
};

// Get all active Admin and Super Admin user IDs
const getActiveAdminUserIds = async () => {
    const admins =
        await adminNotificationRepository.getActiveAdminUsers();

    return admins.map(
        (admin) => admin.id
    );
};

// Create notification safely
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
            "Social Calendar Live notification creation failed:",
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
            "Social Calendar Live multiple notifications creation failed:",
            error
        );

        return [];
    }
};

// Notify all active Admin and Super Admin users
const notifyAllAdmins = async ({
    title,
    message,
    reference_id,
}) => {
    const adminUserIds =
        await getActiveAdminUserIds();

    const notifications = adminUserIds.map(
        (userId) => ({
            user_id: userId,
            title,
            message,
            reference_id,
        })
    );

    return await createNotificationsSafely(
        notifications
    );
};

/* =========================================================
   1. LIVE CREATED
   Admin creates live -> Notify Employee
========================================================= */

const notifyLiveCreated = async (liveId) => {
    const live = await getLiveDetails(liveId);

    if (!live.employee?.user_id) {
        return null;
    }

    return await createNotificationSafely({
        user_id: live.employee.user_id,

        title: "New Social Media Live Assigned",

        message:
            `A new ${live.platform} live activity has been assigned to you for ${live.post_date}. Please review the details.`,

        reference_id: live.id,
    });
};

/* =========================================================
   2. LIVE UPDATED
   Admin updates live -> Notify Employee
========================================================= */

const notifyLiveUpdated = async (liveId) => {
    const live = await getLiveDetails(liveId);

    if (!live.employee?.user_id) {
        return null;
    }

    return await createNotificationSafely({
        user_id: live.employee.user_id,

        title: "Social Media Live Updated",

        message:
            `The details of your assigned ${live.platform} live activity have been updated. Please review the latest information.`,

        reference_id: live.id,
    });
};

/* =========================================================
   3. LIVE CANCELLED
   Admin cancels live -> Notify Employee
========================================================= */

const notifyLiveCancelled = async (liveId) => {
    const live = await getLiveDetails(liveId);

    if (!live.employee?.user_id) {
        return null;
    }

    return await createNotificationSafely({
        user_id: live.employee.user_id,

        title: "Social Media Live Cancelled",

        message:
            `Your assigned ${live.platform} live activity scheduled for ${live.post_date} has been cancelled.`,

        reference_id: live.id,
    });
};

/* =========================================================
   4. EMPLOYEE LIVE CREATED
   Employee creates live -> Notify All Admins
========================================================= */

const notifyEmployeeLiveCreated = async (liveId) => {
    const live = await getLiveDetails(liveId);

    return await notifyAllAdmins({
        title: "New Social Media Live Created",

        message:
            `${live.employee?.first_name || "An employee"} has created a new ${live.platform} live activity scheduled for ${live.post_date}. Please review the details.`,

        reference_id: live.id,
    });
};

/* =========================================================
   5. EMPLOYEE LIVE UPDATED
   Employee updates live -> Notify All Admins
========================================================= */

const notifyEmployeeLiveUpdated = async (liveId) => {
    const live = await getLiveDetails(liveId);

    return await notifyAllAdmins({
        title: "Social Media Live Updated",

        message:
            `${live.employee?.first_name || "An employee"} has updated the ${live.platform} live activity scheduled for ${live.post_date}. Please review the latest details.`,

        reference_id: live.id,
    });
};

/* =========================================================
   6. LIVE STATUS UPDATED
   Employee updates status -> Notify All Admins
========================================================= */

const notifyLiveStatusUpdated = async (liveId) => {
    const live = await getLiveDetails(liveId);

    return await notifyAllAdmins({
        title: "Social Media Live Status Updated",

        message:
            `${live.employee?.first_name || "An employee"} has updated the status of the ${live.platform} live activity to ${live.status}.`,

        reference_id: live.id,
    });
};

/* =========================================================
   7. LIVE COMPLETED
   Employee completes live -> Notify All Admins
========================================================= */

const notifyLiveCompleted = async (liveId) => {
    const live = await getLiveDetails(liveId);

    return await notifyAllAdmins({
        title: "Social Media Live Completed",

        message:
            `${live.employee?.first_name || "An employee"} has marked the ${live.platform} live activity scheduled for ${live.post_date} as completed.`,

        reference_id: live.id,
    });
};

/* =========================================================
   8. LIVE OVERDUE
   Planned live date passed -> Notify Employee and All Admins
========================================================= */

const notifyLiveOverdue = async (liveId) => {
    const live = await getLiveDetails(liveId);

    const notifications = [];

    // Employee notification
    if (live.employee?.user_id) {
        notifications.push({
            user_id: live.employee.user_id,

            title: "Social Media Live Overdue",

            message:
                `Your ${live.platform} live activity scheduled for ${live.post_date} is overdue. Please update its status.`,

            reference_id: live.id,
        });
    }

    // All active Admin and Super Admin notifications
    const adminUserIds =
        await getActiveAdminUserIds();

    for (const adminUserId of adminUserIds) {
        notifications.push({
            user_id: adminUserId,

            title: "Social Media Live Overdue",

            message:
                `The ${live.platform} live activity assigned to ${live.employee?.first_name || "an employee"} has passed its scheduled date and is still pending.`,

            reference_id: live.id,
        });
    }

    return await createNotificationsSafely(
        notifications
    );
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    // Admin creates/updates/cancels Live -> Employee
    notifyLiveCreated,
    notifyLiveUpdated,
    notifyLiveCancelled,

    // Employee creates/updates Live -> All Admins
    notifyEmployeeLiveCreated,
    notifyEmployeeLiveUpdated,

    // Employee status workflow -> All Admins
    notifyLiveStatusUpdated,
    notifyLiveCompleted,

    // Overdue -> Employee + All Admins
    notifyLiveOverdue,
};
