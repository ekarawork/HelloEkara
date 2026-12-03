
"use strict";

const {
    adminSocialCalendarRepository,
} = require("../../repositories/index");

const adminNotificationService =
    require("./notification.service");

/* =========================================================
   CONSTANTS
========================================================= */

const NOTIFICATION_TYPE = "SOCIAL_CALENDAR";

const REFERENCE_TYPE = "SOCIAL_CALENDAR_POST";

/* =========================================================
   HELPERS
========================================================= */

// Get post details with client and creator information
const getPostDetails = async (postId) => {
    const post =
        await adminSocialCalendarRepository.getSocialCalendarPostDetails(
            postId
        );

    if (!post) {
        throw new Error(
            "Social calendar post details not found."
        );
    }

    return post;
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
            "Social Calendar notification creation failed:",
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
            "Social Calendar multiple notifications creation failed:",
            error
        );

        return [];
    }
};

/* =========================================================
   1. POST CREATED
   Admin creates post -> Notify Client
========================================================= */

const notifyPostCreated = async (postId) => {
    const post = await getPostDetails(postId);

    if (!post.client?.user_id) {
        return null;
    }

    return await createNotificationSafely({
        user_id: post.client.user_id,

        title: "New Social Calendar Post",

        message:
            "A new social calendar post has been created for your account. Please review it.",

        reference_id: post.id,
    });
};

/* =========================================================
   2. POST APPROVED
   Client approves post -> Notify Admin
========================================================= */

const notifyPostApproved = async (postId) => {
    const post = await getPostDetails(postId);

    if (!post.created_by) {
        return null;
    }

    return await createNotificationSafely({
        user_id: post.created_by,

        title: "Social Calendar Post Approved",

        message:
            "Your social calendar post has been approved by the client and is ready for scheduling.",

        reference_id: post.id,
    });
};

/* =========================================================
   3. POST SCHEDULED
   Admin schedules post -> Notify Client
========================================================= */

const notifyPostScheduled = async (postId) => {
    const post = await getPostDetails(postId);

    if (!post.client?.user_id) {
        return null;
    }

    const scheduledDate = post.scheduled_at
        ? new Date(post.scheduled_at).toLocaleString(
              "en-IN",
              {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone:
                      process.env.APP_TIMEZONE ||
                      "Asia/Kolkata",
              }
          )
        : "the scheduled time";

    return await createNotificationSafely({
        user_id: post.client.user_id,

        title: "Social Calendar Post Scheduled",

        message:
            `Your ${post.platform} post has been scheduled for ${scheduledDate}.`,

        reference_id: post.id,
    });
};

/* =========================================================
   4. POST PUBLISHED
   Platform publishing successful -> Notify Client
========================================================= */

const notifyPostPublished = async (postId) => {
    const post = await getPostDetails(postId);

    if (!post.client?.user_id) {
        return null;
    }

    return await createNotificationSafely({
        user_id: post.client.user_id,

        title: "Social Calendar Post Published",

        message:
            `Your ${post.platform} post has been successfully published.`,

        reference_id: post.id,
    });
};

/* =========================================================
   5. POST PUBLISH FAILED
   Publishing failed -> Notify Client and Admin
========================================================= */

const notifyPostPublishFailed = async (postId) => {
    const post = await getPostDetails(postId);

    const notifications = [];

    // Client notification
    if (post.client?.user_id) {
        notifications.push({
            user_id: post.client.user_id,

            title: "Social Calendar Publishing Failed",

            message:
                `We were unable to publish your ${post.platform} post. Our team has been notified and will review the issue.`,

            reference_id: post.id,
        });
    }

    // Admin notification
    if (post.created_by) {
        notifications.push({
            user_id: post.created_by,

            title: "Social Calendar Publishing Failed",

            message:
                `Your scheduled ${post.platform} post could not be published. Please review the publishing error.`,

            reference_id: post.id,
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
    notifyPostCreated,
    notifyPostApproved,
    notifyPostScheduled,
    notifyPostPublished,
    notifyPostPublishFailed,
};
