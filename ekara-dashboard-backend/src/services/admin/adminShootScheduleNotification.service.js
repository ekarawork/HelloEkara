"use strict";

const {
    adminShootScheduleRepository,
} = require("../../repositories/index");

const adminNotificationService =
    require("./notification.service");

/* =========================================================
   CONSTANTS
========================================================= */

const NOTIFICATION_TYPE = "CLIENT_SHOOT_SCHEDULE";

const REFERENCE_TYPE = "CLIENT_SHOOT_SCHEDULE";

/* =========================================================
   HELPERS
========================================================= */

// Get shoot schedule details
const getShootScheduleDetails = async (scheduleId) => {
    const schedule =
        await adminShootScheduleRepository.getClientShootScheduleDetails(
            scheduleId
        );

    if (!schedule) {
        throw new Error(
            "Client shoot schedule details not found."
        );
    }

    return schedule;
};

// Get client name
const getClientName = (schedule) => {
    return schedule?.client?.name || "Client";
};

// Format shoot date
const formatShootDate = (date) => {
    if (!date) {
        return "Not specified";
    }

    const datePart = String(date).split("T")[0];

    const parsedDate = new Date(
        `${datePart}T00:00:00Z`
    );

    if (Number.isNaN(parsedDate.getTime())) {
        return "Not specified";
    }

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(parsedDate);
};

// Format shoot time
const formatShootTime = (time) => {
    if (!time) {
        return "Not specified";
    }

    const [hours, minutes] = String(time).split(":");

    if (hours == null || minutes == null) {
        return "Not specified";
    }

    const hour = Number(hours);
    const minute = Number(minutes);

    if (
        !Number.isInteger(hour) ||
        !Number.isInteger(minute) ||
        hour < 0 ||
        hour > 23 ||
        minute < 0 ||
        minute > 59
    ) {
        return "Not specified";
    }

    const period = hour >= 12 ? "PM" : "AM";

    const displayHour = hour % 12 || 12;

    return `${String(displayHour).padStart(2, "0")}:${String(
        minute
    ).padStart(2, "0")} ${period}`;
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
            "Client shoot schedule notification creation failed:",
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
            if (!item.user_id) {
                continue;
            }

            const userKey = String(item.user_id);

            if (notifiedUsers.has(userKey)) {
                continue;
            }

            notifiedUsers.add(userKey);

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
            "Client shoot schedule multiple notifications creation failed:",
            error
        );

        return [];
    }
};

/* =========================================================
   1. SHOOT SCHEDULE CREATED

   Admin creates shoot schedule -> Notify Client
========================================================= */

const notifyShootScheduleCreated = async (scheduleId) => {
    const schedule =
        await getShootScheduleDetails(scheduleId);

    if (!schedule.client?.user_id) {
        return null;
    }

    const startDate = formatShootDate(
        schedule.start_date
    );

    const startTime = formatShootTime(
        schedule.start_time
    );

    return await createNotificationSafely({
        user_id: schedule.client.user_id,

        title: "New Shoot Schedule Created",

        message:
            `A new shoot schedule has been created for your account on ${startDate} at ${startTime}. Please review and confirm the schedule.`,

        reference_id: schedule.id,
    });
};

/* =========================================================
   2. SHOOT SCHEDULE CONFIRMED

   Client confirms shoot schedule -> Notify Admin
========================================================= */

const notifyShootScheduleConfirmed = async (scheduleId) => {
    const schedule =
        await getShootScheduleDetails(scheduleId);

    if (!schedule.created_by) {
        return null;
    }

    const clientName = getClientName(schedule);

    const startDate = formatShootDate(
        schedule.start_date
    );

    const startTime = formatShootTime(
        schedule.start_time
    );

    return await createNotificationSafely({
        user_id: schedule.created_by,

        title: "Shoot Schedule Confirmed",

        message:
            `${clientName} has confirmed the shoot schedule for ${startDate} at ${startTime}.`,

        reference_id: schedule.id,
    });
};

/* =========================================================
   3. SHOOT SCHEDULE DELAYED

   Client delays shoot schedule -> Notify Admin
========================================================= */

const notifyShootScheduleDelayed = async (scheduleId) => {
    const schedule =
        await getShootScheduleDetails(scheduleId);

    if (!schedule.created_by) {
        return null;
    }

    const clientName = getClientName(schedule);

    const startDate = formatShootDate(
        schedule.start_date
    );

    const startTime = formatShootTime(
        schedule.start_time
    );

    return await createNotificationSafely({
        user_id: schedule.created_by,

        title: "Shoot Schedule Delayed",

        message:
            `${clientName} has marked the shoot schedule for ${startDate} at ${startTime} as delayed. Please coordinate with the client and assigned team.`,

        reference_id: schedule.id,
    });
};

/* =========================================================
   4. SHOOT SCHEDULE COMPLETED

   Client completes shoot schedule -> Notify Admin
========================================================= */

const notifyShootScheduleCompleted = async (scheduleId) => {
    const schedule =
        await getShootScheduleDetails(scheduleId);

    if (!schedule.created_by) {
        return null;
    }

    const clientName = getClientName(schedule);

    const startDate = formatShootDate(
        schedule.start_date
    );

    return await createNotificationSafely({
        user_id: schedule.created_by,

        title: "Shoot Schedule Completed",

        message:
            `${clientName} has marked the shoot schedule for ${startDate} as completed.`,

        reference_id: schedule.id,
    });
};

/* =========================================================
   5. SHOOT SCHEDULE CANCELLED

   Client cancels shoot schedule -> Notify Admin
========================================================= */

const notifyShootScheduleCancelled = async (scheduleId) => {
    const schedule =
        await getShootScheduleDetails(scheduleId);

    if (!schedule.created_by) {
        return null;
    }

    const clientName = getClientName(schedule);

    const startDate = formatShootDate(
        schedule.start_date
    );

    const cancellationReason =
        schedule.cancellation_reason ||
        "No reason provided";

    return await createNotificationSafely({
        user_id: schedule.created_by,

        title: "Shoot Schedule Cancelled",

        message:
            `${clientName} has cancelled the shoot schedule for ${startDate}. Reason: ${cancellationReason}`,

        reference_id: schedule.id,
    });
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    notifyShootScheduleCreated,

    notifyShootScheduleConfirmed,

    notifyShootScheduleDelayed,

    notifyShootScheduleCompleted,

    notifyShootScheduleCancelled,
};