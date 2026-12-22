
"use strict";

const {
    adminSocialCalendarRepository,
    adminClientRepository,
    adminClientSocialAccountRepository,
} = require("../../repositories/index");

const {
    sequelize,
} = require("../../database/models");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

const adminSocialCalendarNotificationService = require(
    "./adminSocialCalendarNotification.service"
);

const adminSocialCalendarEmailService = require(
    "./adminSocialCalendarEmail.service"
);

const executePostSideEffects = async (
    actions,
    postId
) => {
    const results = await Promise.allSettled(
        actions.map((action) => action())
    );

    results.forEach((result, index) => {
        if (result.status === "rejected") {
            logger.error(
                `Social Calendar side effect failed for post ${postId}:`,
                result.reason
            );
        }
    });
};


const validatePostMedia = (platform, contentType, media) => {
    // Media validation only for Instagram
    if (platform !== "instagram") {
        return;
    }

    if (!Array.isArray(media) || media.length === 0) {
        throw new ApiError(
            400,
            "At least one media file is required for Instagram."
        );
    }

    for (const item of media) {
        if (!item || typeof item !== "object") {
            throw new ApiError(400, "Invalid media item.");
        }

        if (
            !item.file_url ||
            !item.public_id ||
            !["thumbnail", "image", "video"].includes(item.media_type)
        ) {
            throw new ApiError(
                400,
                "Every media item must contain valid media_type, file_url and public_id."
            );
        }

        if (
            item.sort_order !== undefined &&
            (!Number.isInteger(item.sort_order) || item.sort_order < 0)
        ) {
            throw new ApiError(
                400,
                "Media sort_order must be a non-negative integer."
            );
        }
    }

    const thumbnails = media.filter(
        (item) => item.media_type === "thumbnail"
    );

    const images = media.filter(
        (item) => item.media_type === "image"
    );

    const videos = media.filter(
        (item) => item.media_type === "video"
    );

    if (contentType === "post") {
        const validSingleImage =
            media.length === 1 &&
            (thumbnails.length === 1 || images.length === 1) &&
            videos.length === 0;

        if (!validSingleImage) {
            throw new ApiError(
                400,
                "Post requires exactly one thumbnail or image."
            );
        }
    }

    if (contentType === "reel") {
        if (
            media.length !== 2 ||
            thumbnails.length !== 1 ||
            videos.length !== 1 ||
            images.length !== 0
        ) {
            throw new ApiError(
                400,
                "Reel requires exactly one thumbnail and one video."
            );
        }
    }

    if (contentType === "carousel") {
        if (
            thumbnails.length !== 1 ||
            images.length < 2 ||
            videos.length !== 0 ||
            media.length !== thumbnails.length + images.length
        ) {
            throw new ApiError(
                400,
                "Carousel requires one thumbnail and at least two images."
            );
        }
    }

    if (contentType === "story") {
        if (
            images.length < 2 ||
            thumbnails.length !== 0 ||
            videos.length !== 0 ||
            media.length !== images.length
        ) {
            throw new ApiError(
                400,
                "Story requires at least two images."
            );
        }
    }
};

// Save media records inside the current transaction
const savePostMedia = async (
    postId,
    media,
    transaction
) => {
    if (!media || media.length === 0) {
        return [];
    }

    const mediaPayload = media.map((item, index) => ({
        social_calendar_post_id: postId,
        media_type: item.media_type,
        file_url: item.file_url,
        public_id: item.public_id,
        mime_type: item.mime_type || null,
        file_size: item.file_size ?? null,
        sort_order:
            item.sort_order !== undefined
                ? item.sort_order
                : index,
    }));

    return await adminSocialCalendarRepository
        .bulkCreateSocialCalendarPostMedia(
            mediaPayload,
            transaction
        );
};

/* =========================================================
   CREATE SOCIAL CALENDAR POST
   Admin creates post -> Notify Client
========================================================= */

const createSocialCalendarPost = async (
    payload,
    userId
) => {
    const transaction = await sequelize.transaction();

    try {
        console.log("SERVICE PAYLOAD:", payload);
console.log("SERVICE CLIENT ID:", payload.client_id);
console.log("SERVICE USER ID:", userId);
        // Check client exists
        const client = await adminClientRepository.findById(
            payload.client_id,
            { transaction }
        );

        if (!client) {
            throw new ApiError(
                404,
                "Client not found."
            );
        }

        // Client should be active
        if (client.status !== "ACTIVE") {
            throw new ApiError(
                400,
                "Cannot create social calendar post for an inactive client."
            );
        }


        // Extract media separately from post fields
        const { media, ...postPayload } = payload;

// Validate media only for Instagram
if (postPayload.platform === "instagram") {
    validatePostMedia(
        postPayload.platform,
        postPayload.content_type,
        media
    );
}

        // Admin-created posts must always start as draft
        const socialCalendarPost =
            await adminSocialCalendarRepository.createSocialCalendarPost(
                {
                    ...postPayload,

                    status: "draft",

                    scheduled_at: null,
                    published_at: null,
                    platform_post_id: null,
                    publish_error: null,

                    created_by: userId,
                    updated_by: userId,
                },
                transaction
            );

        // Save uploaded media records
        if (media && media.length > 0) {
            await savePostMedia(
                socialCalendarPost.id,
                media,
                transaction
            );
        }

        await transaction.commit();


        // Get complete post details
        const createdPost =
            await adminSocialCalendarRepository.getSocialCalendarPostDetails(
                socialCalendarPost.id
            );

        // Send notification and email after successful DB commit
        await executePostSideEffects(
            [
                // Website notification to client
                () =>
                    adminSocialCalendarNotificationService.notifyPostCreated(
                        socialCalendarPost.id
                    ),

                // Email to client
                () =>
                    adminSocialCalendarEmailService.sendPostCreatedEmailToClient(
                        createdPost
                    ),
            ],
            socialCalendarPost.id
        );

        return createdPost;
        
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

/* =========================================================
   UPDATE SOCIAL CALENDAR POST
   Admin can update post details only.
========================================================= */


const updateSocialCalendarPost = async (
    uuid,
    payload,
    userId
) => {
    const transaction = await sequelize.transaction();

    try {
        // Extract media separately
        const { media, ...postPayload } = payload;

        // Prevent direct workflow changes through generic update API
        const restrictedFields = [
            "status",
            "scheduled_at",
            "published_at",
            "platform_post_id",
            "publish_error",
        ];

        const restrictedField = restrictedFields.find(
            (field) =>
                Object.prototype.hasOwnProperty.call(
                    postPayload,
                    field
                )
        );

        if (restrictedField) {
            throw new ApiError(
                400,
                `Cannot update ${restrictedField} directly. Use the appropriate social calendar workflow action.`
            );
        }

        // Find existing post
        const socialCalendarPost =
            await adminSocialCalendarRepository.findByUuid(
                uuid,
                { transaction }
            );

        if (!socialCalendarPost) {
            throw new ApiError(
                404,
                "Social calendar post not found."
            );
        }

const platform =
    postPayload.platform || socialCalendarPost.platform;

if (platform === "instagram" && media !== undefined) {
    validatePostMedia(
        platform,
        postPayload.content_type || socialCalendarPost.content_type,
        media
    );
}

        // If client_id is being changed, validate client
        if (
            postPayload.client_id &&
            Number(postPayload.client_id) !==
                Number(socialCalendarPost.client_id)
        ) {
            const client = await adminClientRepository.findById(
                postPayload.client_id,
                { transaction }
            );

            if (!client) {
                throw new ApiError(
                    404,
                    "Client not found."
                );
            }

            if (client.status !== "ACTIVE") {
                throw new ApiError(
                    400,
                    "Cannot assign social calendar post to an inactive client."
                );
            }
        }

        // Update post details
        await adminSocialCalendarRepository.updateSocialCalendarPost(
            socialCalendarPost,
            {
                ...postPayload,
                updated_by: userId,
            },
            transaction
        );

        // Replace media records only when media is provided
        if (media !== undefined) {
            await adminSocialCalendarRepository
                .deleteSocialCalendarPostMedia(
                    socialCalendarPost.id,
                    transaction
                );

            if (media.length > 0) {
                await savePostMedia(
                    socialCalendarPost.id,
                    media,
                    transaction
                );
            }
        }

        await transaction.commit();

        // Return updated post details
        const updatedPost =
            await adminSocialCalendarRepository.getSocialCalendarPostDetails(
                socialCalendarPost.id
            );

        return updatedPost;

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};


/* =========================================================
   SCHEDULE SOCIAL CALENDAR POST
   Admin schedules approved post -> Notify Client
========================================================= */

const scheduleSocialCalendarPost = async (
    uuid,
    scheduledAt,
    userId
) => {
    const transaction = await sequelize.transaction();

    try {
        // Validate scheduled date
        const scheduledDate = new Date(scheduledAt);

        if (
            !scheduledAt ||
            Number.isNaN(scheduledDate.getTime())
        ) {
            throw new ApiError(
                400,
                "A valid scheduled publishing date and time is required."
            );
        }

        // Scheduled time must be in the future
        if (scheduledDate.getTime() <= Date.now()) {
            throw new ApiError(
                400,
                "Publishing date and time must be in the future."
            );
        }

        // Find existing post
        const socialCalendarPost =
            await adminSocialCalendarRepository.findByUuid(
                uuid,
                { transaction }
            );

        if (!socialCalendarPost) {
            throw new ApiError(
                404,
                "Social calendar post not found."
            );
        }

        // Only client-approved posts can be scheduled
        if (socialCalendarPost.status !== "approved") {
            throw new ApiError(
                400,
                "Only client-approved posts can be scheduled."
            );
        }

        // Update scheduling information
        await adminSocialCalendarRepository.updateSocialCalendarPost(
            socialCalendarPost,
            {
                status: "scheduled",
                scheduled_at: scheduledDate,
                published_at: null,
                platform_post_id: null,
                publish_error: null,
                updated_by: userId,
            },
            transaction
        );

        await transaction.commit();

        // Get updated post details
        const scheduledPost =
            await adminSocialCalendarRepository.getSocialCalendarPostDetails(
                socialCalendarPost.id
            );

        // Send notification and email after successful DB commit
        await executePostSideEffects(
            [
                // Website notification to client
                () =>
                    adminSocialCalendarNotificationService.notifyPostScheduled(
                        socialCalendarPost.id
                    ),

                // Email to client
                () =>
                    adminSocialCalendarEmailService.sendPostScheduledEmailToClient(
                        scheduledPost
                    ),
            ],
            socialCalendarPost.id
        );

        return scheduledPost;

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

/* =========================================================
   GET SOCIAL CALENDAR POST
========================================================= */

const getSocialCalendarPost = async (uuid) => {
    const socialCalendarPost =
        await adminSocialCalendarRepository.findByUuid(uuid);

    if (!socialCalendarPost) {
        throw new ApiError(
            404,
            "Social calendar post not found."
        );
    }

    const post =
        await adminSocialCalendarRepository.getSocialCalendarPostDetails(
            socialCalendarPost.id
        );

    if (!post) {
        throw new ApiError(
            404,
            "Social calendar post not found."
        );
    }

    return post;
};

/* =========================================================
   GET SOCIAL CALENDAR POSTS
========================================================= */

const getSocialCalendarPosts = async (query) => {
    return await adminSocialCalendarRepository.getSocialCalendarPosts(
        query
    );
};

/* =========================================================
   DELETE SOCIAL CALENDAR POST
========================================================= */

const deleteSocialCalendarPost = async (uuid) => {
    const transaction = await sequelize.transaction();

    try {
        // Find post
        const socialCalendarPost =
            await adminSocialCalendarRepository.findByUuid(
                uuid,
                { transaction }
            );

        if (!socialCalendarPost) {
            throw new ApiError(
                404,
                "Social calendar post not found."
            );
        }

        // Permanent delete
        await adminSocialCalendarRepository.deleteSocialCalendarPost(
            socialCalendarPost,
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

/* =========================================================
   PUBLISH SOCIAL CALENDAR POST
   Admin confirms that the post has actually been published
========================================================= */
const publishSocialCalendarPost = async (
    uuid,
    userId
) => {
    const transaction = await sequelize.transaction();

    try {
        const socialCalendarPost =
            await adminSocialCalendarRepository.findByUuid(
                uuid,
                { transaction }
            );

        if (!socialCalendarPost) {
            throw new ApiError(
                404,
                "Social calendar post not found."
            );
        }

        // Only scheduled or overdue posts can be published
        if (
            !["scheduled", "Overdue"].includes(
                socialCalendarPost.status
            )
        ) {
            throw new ApiError(
                400,
                "Only scheduled or overdue posts can be marked as published."
            );
        }

        await adminSocialCalendarRepository.updateSocialCalendarPost(
            socialCalendarPost,
            {
                status: "published",
                published_at: new Date(),
                publish_error: null,
                updated_by: userId,
            },
            transaction
        );

        await transaction.commit();

        // Get updated post details
        const publishedPost =
            await adminSocialCalendarRepository.getSocialCalendarPostDetails(
                socialCalendarPost.id
            );

        // Notify and email client after successful DB commit
        await executePostSideEffects(
            [
                // Website notification to client
                () =>
                    adminSocialCalendarNotificationService.notifyPostPublished(
                        socialCalendarPost.id
                    ),

                // Email to client
                () =>
                    adminSocialCalendarEmailService.sendPostPublishedEmailToClient(
                        publishedPost
                    ),
            ],
            socialCalendarPost.id
        );

        return publishedPost;

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);
        throw error;
    }
};

/* =========================================================
   GET CLIENT SOCIAL ACCOUNTS
========================================================= */

const getClientSocialAccounts = async ({
    client_id,
    platform,
}) => {
    // Check client exists
    const client = await adminClientRepository.findById(
        client_id
    );

    if (!client) {
        throw new ApiError(
            404,
            "Client not found."
        );
    }

    return await adminClientSocialAccountRepository.getClientSocialAccounts({
        client_id,
        platform,
    });
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    createSocialCalendarPost,
    updateSocialCalendarPost,
    scheduleSocialCalendarPost,
    getSocialCalendarPost,
    getSocialCalendarPosts,
    deleteSocialCalendarPost,
    publishSocialCalendarPost,
    getClientSocialAccounts,
};
