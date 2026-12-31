
"use strict";

const { Op } = require("sequelize");

const {
    social_calendar_post,
    social_calendar_post_media,
    client_social_account,
    user,
    client,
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
            "social_account_id",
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
                model: social_calendar_post_media,
                as: "media",
                attributes: [
                    "id",
                    "uuid",
                    "social_calendar_post_id",
                    "media_type",
                    "file_url",
                    "mime_type",
                    "file_size",
                    "sort_order",
                ],
                required: false,
                separate: true,
                order: [
                    ["sort_order", "ASC"],
                    ["id", "ASC"],
                ],
            },
            {
                model: client_social_account,
                as: "socialAccount",
                attributes: [
                    "id",
                    "uuid",
                    "client_id",
                    "platform",
                    "username",
                    "display_name",
                    "profile_url",
                    "profile_picture_url",
                    "status",
                    "is_primary",
                ],
                required: false,
            },
            {
                    model: client,
                    as: "client",
                    attributes: [
                        "id",
                        "uuid",
                        "name",
                        "email",
                        "profile_photo",
                    ],
                    required: false,
                },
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

    if (post.status !== "draft") {
        return {
            outcome: "INVALID_STATUS",
            currentStatus: post.status,
        };
    }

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
                "social_account_id",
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
                {
                    model: social_calendar_post_media,
                    as: "media",
                    attributes: [
                        "id",
                        "uuid",
                        "social_calendar_post_id",
                        "media_type",
                        "file_url",
                        "mime_type",
                        "file_size",
                        "sort_order",
                    ],
                    required: false,
                    separate: true,
                    order: [
                        ["sort_order", "ASC"],
                        ["id", "ASC"],
                    ],
                },
                {
                    model: client_social_account,
                    as: "socialAccount",
                    attributes: [
                        "id",
                        "uuid",
                        "client_id",
                        "platform",
                        "username",
                        "display_name",
                        "profile_url",
                        "profile_picture_url",
                        "status",
                        "is_primary",
                    ],
                    required: false,
                },
                {
                    model: client,
                    as: "client",
                    attributes: [
                        "id",
                        "uuid",
                        "name",
                        "email",
                        "profile_photo",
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
