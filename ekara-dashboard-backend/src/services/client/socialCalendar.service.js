
"use strict";

const {
    clientSocialCalendarRepository,
} = require("../../repositories/index");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

const adminSocialCalendarNotificationService = require(
    "../admin/adminSocialCalendarNotification.service"
);

const adminSocialCalendarEmailService = require(
    "../admin/adminSocialCalendarEmail.service"
);

/* ========================= Side Effects ========================= */

// Notification/email failures should not break the approval process
const executePostSideEffects = async (actions, postId) => {
    const results = await Promise.allSettled(
        actions.map((action) => action())
    );

    results.forEach((result, index) => {
        if (result.status === "rejected") {
            logger.error(
                `Social Calendar approval side effect failed for post ${postId}:`,
                result.reason
            );
        }
    });
};

/* ========================= Get Social Calendar Dashboard ========================= */

// Get social calendar dashboard for authenticated client
const getClientSocialCalendarDashboard = async (
    clientId,
    {
        startDate,
        endDate,
        platform,
        status,
        contentType,
    } = {}
) => {
    if (!clientId) {
        throw new ApiError(
            401,
            "Client authentication is required."
        );
    }

/* =========================================================
   DATE VALIDATION
========================================================= */

const isValidDate = (date) => {
    if (
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
        return false;
    }

    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    return (
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date
    );
};

if (startDate && !isValidDate(startDate)) {
    throw new ApiError(
        400,
        "Start date must be a valid date in YYYY-MM-DD format."
    );
}

if (endDate && !isValidDate(endDate)) {
    throw new ApiError(
        400,
        "End date must be a valid date in YYYY-MM-DD format."
    );
}

if (startDate && endDate && startDate > endDate) {
    throw new ApiError(
        400,
        "Start date cannot be greater than end date."
    );
}

    /* =========================================================
       PLATFORM VALIDATION
    ========================================================= */

    const allowedPlatforms = [
        "instagram",
        "facebook",
        "linkedin",
        "youtube",
    ];

    if (
        platform &&
        !allowedPlatforms.includes(platform)
    ) {
        throw new ApiError(
            400,
            "Invalid social media platform."
        );
    }

    /* =========================================================
       STATUS VALIDATION
    ========================================================= */

    const allowedStatuses = [
        "draft",
        "approved",
        "scheduled",
        "published",
        "Overdue",
    ];

    if (
        status &&
        !allowedStatuses.includes(status)
    ) {
        throw new ApiError(
            400,
            "Invalid social calendar status."
        );
    }

    /* =========================================================
       CONTENT TYPE VALIDATION
    ========================================================= */

    const allowedContentTypes = [
        "post",
        "reel",
        "carousel",
        "story",
    ];

    if (
        contentType &&
        !allowedContentTypes.includes(contentType)
    ) {
        throw new ApiError(
            400,
            "Invalid social calendar content type."
        );
    }

    /* =========================================================
       GET POSTS
    ========================================================= */

    const posts =
        await clientSocialCalendarRepository.getClientSocialCalendarPosts({
            client_id: clientId,
            start_date: startDate,
            end_date: endDate,
            platform,
            status,
            content_type: contentType,
        });

    return {
        rows: posts,
    };
};

/* ========================= Approve Social Calendar Post ========================= */

// Client can only approve a draft post
const approveClientSocialCalendarPost = async (
    clientId,
    uuid
) => {
    /* =========================================================
       CLIENT AUTHENTICATION
    ========================================================= */

    if (!clientId) {
        throw new ApiError(
            401,
            "Client authentication is required."
        );
    }

    /* =========================================================
       UUID VALIDATION
    ========================================================= */

    if (
        !uuid ||
        typeof uuid !== "string"
    ) {
        throw new ApiError(
            400,
            "Valid social calendar post UUID is required."
        );
    }

    /* =========================================================
       REPOSITORY
    ========================================================= */

    const result =
        await clientSocialCalendarRepository.approveClientSocialCalendarPost({
            client_id: clientId,
            uuid,
        });

    /* =========================================================
       NOT FOUND
    ========================================================= */

    if (result.outcome === "NOT_FOUND") {
        throw new ApiError(
            404,
            "Social calendar post not found."
        );
    }

    /* =========================================================
       INVALID CURRENT STATUS
    ========================================================= */

    if (result.outcome === "INVALID_STATUS") {
        throw new ApiError(
            409,
            `This post cannot be approved because its current status is "${result.currentStatus}". Only draft posts can be approved by the client.`
        );
    }

    /* =========================================================
       SUCCESS
    ========================================================= */

    const approvedPost = result.post;

    await executePostSideEffects(
        [
            () =>
                adminSocialCalendarNotificationService.notifyPostApproved(
                    approvedPost.id
                ),

            () =>
                adminSocialCalendarEmailService.sendPostApprovedEmailToAdmin(
                    approvedPost
                ),
        ],
        approvedPost.id
    );

    return {
        row: approvedPost,
    };
};

/* ========================= Export ========================= */

module.exports = {
    getClientSocialCalendarDashboard,
    approveClientSocialCalendarPost,
};
