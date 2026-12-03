
"use strict";

const { Op } = require("sequelize");

const {
    social_calendar_post,
    user,
} = require("../../database/models");

/* ========================= Social Calendar Dashboard ========================= */

// Get social calendar posts for authenticated client
const getClientSocialCalendarPosts = async ({
    client_id,
    start_date,
    end_date,
    platform,
    status,
    content_type,
}) => {
    const where = {
        client_id,
    };

    if (start_date && end_date) {
        where.post_date = {
            [Op.between]: [start_date, end_date],
        };
    } else if (start_date) {
        where.post_date = {
            [Op.gte]: start_date,
        };
    } else if (end_date) {
        where.post_date = {
            [Op.lte]: end_date,
        };
    }

    if (platform) {
        where.platform = platform;
    }

    if (status) {
        where.status = status;
    }

    if (content_type) {
        where.content_type = content_type;
    }

    return await social_calendar_post.findAll({
        where,

        attributes: [
            "id",
            "uuid",
            "client_id",
            "post_date",
            "platform",
            "status",
            "content_type",
            "note",
            "scheduled_at",
            "published_at",
            "createdAt",
            "updatedAt",
        ],

        order: [
            ["post_date", "ASC"],
            ["id", "ASC"],
        ],
    });
};

/* ========================= Approve Client Social Calendar Post ========================= */

// Client can only change draft status to approved
const approveClientSocialCalendarPost = async ({
    client_id,
    uuid,
}) => {
    /* =========================================================
       FIND CLIENT POST
    ========================================================= */

    const post = await social_calendar_post.findOne({
        where: {
            uuid,
            client_id,
        },

        attributes: [
            "id",
            "uuid",
            "client_id",
            "created_by",
            "status",
        ],
    });

    if (!post) {
        return {
            outcome: "NOT_FOUND",
        };
    }

    /* =========================================================
       CHECK CURRENT STATUS
    ========================================================= */

    if (post.status !== "draft") {
        return {
            outcome: "INVALID_STATUS",
            currentStatus: post.status,
        };
    }

    /* =========================================================
       ATOMIC STATUS UPDATE
    ========================================================= */

    const [updatedRows] =
        await social_calendar_post.update(
            {
                status: "approved",
            },
            {
                where: {
                    id: post.id,
                    client_id,
                    status: "draft",
                },
            }
        );

    if (!updatedRows) {
        const latestPost =
            await social_calendar_post.findOne({
                where: {
                    id: post.id,
                    client_id,
                },

                attributes: ["status"],
            });

        return {
            outcome: "INVALID_STATUS",
            currentStatus:
                latestPost?.status || post.status,
        };
    }

    /* =========================================================
       FETCH UPDATED POST WITH CREATOR DETAILS
    ========================================================= */

    const updatedPost =
        await social_calendar_post.findOne({
            where: {
                id: post.id,
                client_id,
            },

            attributes: [
                "id",
                "uuid",
                "client_id",
                "created_by",
                "post_date",
                "platform",
                "status",
                "content_type",
                "note",
                "scheduled_at",
                "published_at",
                "createdAt",
                "updatedAt",
            ],

            include: [
                {
                    model: user,
                    as: "createdBy",
                    attributes: [
                        "id",
                        "first_name",
                        "last_name",
                        "email",
                    ],
                    required: false,
                },
            ],
        });

    return {
        outcome: "UPDATED",
        post: updatedPost,
    };
};

/* ========================= Export ========================= */

module.exports = {
    getClientSocialCalendarPosts,
    approveClientSocialCalendarPost,
};
