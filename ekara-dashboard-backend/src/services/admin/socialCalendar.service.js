
"use strict";

const {
    adminSocialCalendarRepository,
    adminClientRepository,
} = require("../../repositories/index");

const {
    sequelize,
} = require("../../database/models");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

/* =========================================================
   SOCIAL CALENDAR NOTIFICATION SERVICE
========================================================= */

const adminSocialCalendarNotificationService = require(
    "./adminSocialCalendarNotification.service"
);

/* =========================================================
   SOCIAL CALENDAR EMAIL SERVICE
========================================================= */

const adminSocialCalendarEmailService = require(
    "./adminSocialCalendarEmail.service"
);

/* =========================================================
   SAFE LIFECYCLE NOTIFICATIONS
   Email / notification failure must not break main workflow.
========================================================= */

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

        // Admin-created posts must always start as draft
        const socialCalendarPost =
            await adminSocialCalendarRepository.createSocialCalendarPost(
                {
                    ...payload,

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
                    payload,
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

        // If client_id is being changed, validate client
        if (
            payload.client_id &&
            Number(payload.client_id) !==
                Number(socialCalendarPost.client_id)
        ) {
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

            if (client.status !== "ACTIVE") {
                throw new ApiError(
                    400,
                    "Cannot assign social calendar post to an inactive client."
                );
            }
        }

        await adminSocialCalendarRepository.updateSocialCalendarPost(
            socialCalendarPost,
            {
                ...payload,
                updated_by: userId,
            },
            transaction
        );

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

/* =========================================================
   PUBLISH SOCIAL CALENDAR POST
   Admin publishes post -> Notify and Email Client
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
};
