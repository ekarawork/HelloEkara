
"use strict";

const {
    adminSocialCalendarRepository,
} = require("../../repositories/index");

const adminSocialCalendarEmailService = require(
    "./adminSocialCalendarEmail.service"
);

const logger = require("../../utils/winston.util");

/* =========================================================
   PROCESS OVERDUE SOCIAL CALENDAR POSTS
========================================================= */

const processOverdueSocialCalendarPosts = async () => {
    const currentDate = new Date();

    try {
        // Find scheduled posts whose scheduled time has passed
        const overduePosts =
            await adminSocialCalendarRepository.getOverduePosts(
                currentDate
            );

        if (!overduePosts.length) {
            return;
        }

        for (const post of overduePosts) {
            try {
                // Atomically update scheduled -> Overdue
                const [updatedCount] =
                    await adminSocialCalendarRepository.markPostAsOverdue(
                        post.id,
                        currentDate
                    );

                // Skip if another process already updated this post
                if (updatedCount !== 1) {
                    continue;
                }

                // Fetch complete post details with client email
                const updatedPost =
                    await adminSocialCalendarRepository.getSocialCalendarPostDetails(
                        post.id
                    );

                if (!updatedPost) {
                    logger.error(
                        `Overdue post details not found for post ${post.id}`
                    );
                    continue;
                }

                // Send overdue email to client
                await adminSocialCalendarEmailService.sendPostOverdueEmailToClient(
                    updatedPost
                );

            } catch (error) {
                logger.error(
                    `Failed to process overdue social calendar post ${post.id}:`,
                    error
                );
            }
        }

    } catch (error) {
        logger.error(
            "Social Calendar overdue processor failed:",
            error
        );
    }
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    processOverdueSocialCalendarPosts,
};
