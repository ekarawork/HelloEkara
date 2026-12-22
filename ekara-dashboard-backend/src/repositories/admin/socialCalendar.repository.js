
"use strict";

const { Op } = require("sequelize");

const {
    social_calendar_post,
    social_calendar_post_media,
    client,
    user,
    client_social_account,
} = require("../../database/models");

/* ========================= Social Calendar Post ========================= */

// Create social calendar post
const createSocialCalendarPost = async (payload, transaction) => {
    return await social_calendar_post.create(payload, {
        transaction,
    });
};

// Find social calendar post by ID
const findById = async (id, options = {}) => {
    return await social_calendar_post.findByPk(id, {
        ...options,
    });
};

// Find social calendar post by UUID
const findByUuid = async (uuid, options = {}) => {
    return await social_calendar_post.findOne({
        where: { uuid },
        ...options,
    });
};

// Update social calendar post
const updateSocialCalendarPost = async (
    socialCalendarPost,
    payload,
    transaction
) => {
    return await socialCalendarPost.update(payload, {
        transaction,
    });
};

// Permanently delete social calendar post
const deleteSocialCalendarPost = async (
    socialCalendarPost,
    transaction
) => {
    return await socialCalendarPost.destroy({
        transaction,
    });
};

/* ========================= Social Calendar Post Media ========================= */

// Create single media record
const createSocialCalendarPostMedia = async (
    payload,
    transaction
) => {
    return await social_calendar_post_media.create(payload, {
        transaction,
    });
};

// Create multiple media records
const bulkCreateSocialCalendarPostMedia = async (
    payload,
    transaction
) => {
    return await social_calendar_post_media.bulkCreate(payload, {
        transaction,
    });
};

// Find media records by post ID
const getSocialCalendarPostMedia = async (
    socialCalendarPostId,
    transaction
) => {
    return await social_calendar_post_media.findAll({
        where: {
            social_calendar_post_id: socialCalendarPostId,
        },
        order: [
            ["sort_order", "ASC"],
            ["id", "ASC"],
        ],
        transaction,
    });
};

// Delete all media records belonging to a post
const deleteSocialCalendarPostMedia = async (
    socialCalendarPostId,
    transaction
) => {
    return await social_calendar_post_media.destroy({
        where: {
            social_calendar_post_id: socialCalendarPostId,
        },
        transaction,
    });
};

/* ========================= Social Calendar List ========================= */

const getSocialCalendarPosts = async ({
    client_id,
    start_date,
    end_date,
    platform,
    status,
    content_type,
}) => {
    const where = {};

    if (client_id) {
        where.client_id = client_id;
    }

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

        include: [
            {
                model: client,
                as: "client",
                required: true,
                attributes: [
                    "id",
                    "uuid",
                    "name",
                    "email",
                ],
            },
            {
                model: client_social_account,
                as: "socialAccount",
                required: false,
                attributes: [
                    "id",
                    "uuid",
                    "platform",
                    "platform_user_id",
                    "username",
                    "display_name",
                    "profile_url",
                    "profile_picture_url",
                    "status",
                    "is_primary",
                ],
            },
            {
                model: social_calendar_post_media,
                as: "media",
                required: false,
                separate: true,
                attributes: [
                    "id",
                    "uuid",
                    "social_calendar_post_id",
                    "media_type",
                    "file_url",
                    "public_id",
                    "mime_type",
                    "file_size",
                    "sort_order",
                    "createdAt",
                    "updatedAt",
                ],
                order: [
                    ["sort_order", "ASC"],
                    ["id", "ASC"],
                ],
            },
        ],

        order: [
            ["post_date", "ASC"],
            ["scheduled_at", "ASC"],
            ["id", "ASC"],
        ],
    });
};

/* ========================= Social Calendar Details ========================= */

const getSocialCalendarPostDetails = async (id) => {
    return await social_calendar_post.findByPk(id, {
        include: [
            {
                model: client,
                as: "client",
                required: true,
                attributes: [
                    "id",
                    "uuid",
                    "name",
                    "email",
                    "user_id",
                ],
            },
            {
                model: client_social_account,
                as: "socialAccount",
                required: false,
                attributes: [
                    "id",
                    "uuid",
                    "platform",
                    "platform_user_id",
                    "username",
                    "display_name",
                    "profile_url",
                    "profile_picture_url",
                    "status",
                    "is_primary",
                    "connected_at",
                    "last_synced_at",
                ],
            },
            {
                model: user,
                as: "createdBy",
                required: false,
                attributes: [
                    "id",
                    "first_name",
                    "last_name",
                    "email",
                ],
            },
            {
                model: user,
                as: "updatedBy",
                required: false,
                attributes: [
                    "id",
                    "first_name",
                    "last_name",
                    "email",
                ],
            },
            {
                model: social_calendar_post_media,
                as: "media",
                required: false,
                separate: true,
                attributes: [
                    "id",
                    "uuid",
                    "social_calendar_post_id",
                    "media_type",
                    "file_url",
                    "public_id",
                    "mime_type",
                    "file_size",
                    "sort_order",
                    "createdAt",
                    "updatedAt",
                ],
                order: [
                    ["sort_order", "ASC"],
                    ["id", "ASC"],
                ],
            },
        ],
    });
};

/* ========================= Scheduled Posts ========================= */

// Get posts whose scheduled publishing time has arrived
const getScheduledPostsForPublishing = async (currentDate = new Date()) => {
    return await social_calendar_post.findAll({
        where: {
            status: "scheduled",
            scheduled_at: {
                [Op.lte]: currentDate,
                [Op.not]: null,
            },
        },
        order: [
            ["scheduled_at", "ASC"],
            ["id", "ASC"],
        ],
    });
};

/* ========================= Overdue Posts ========================= */

// Get scheduled posts whose publishing time has passed
const getOverduePosts = async (currentDate = new Date()) => {
    return await social_calendar_post.findAll({
        where: {
            status: "scheduled",
            scheduled_at: {
                [Op.lt]: currentDate,
                [Op.not]: null,
            },
        },
        order: [
            ["scheduled_at", "ASC"],
            ["id", "ASC"],
        ],
    });
};

/* ========================= Update Overdue Posts ========================= */

// Mark scheduled posts as overdue when their scheduled time has passed
const markOverduePosts = async (currentDate = new Date()) => {
    return await social_calendar_post.update(
        {
            status: "Overdue",
        },
        {
            where: {
                status: "scheduled",
                scheduled_at: {
                    [Op.lte]: currentDate,
                    [Op.not]: null,
                },
            },
        }
    );
};

/* ========================= Mark Single Post Overdue ========================= */

// Atomically mark one scheduled post as overdue
const markPostAsOverdue = async (
    postId,
    currentDate = new Date()
) => {
    return await social_calendar_post.update(
        {
            status: "Overdue",
        },
        {
            where: {
                id: postId,
                status: "scheduled",
                scheduled_at: {
                    [Op.lte]: currentDate,
                    [Op.not]: null,
                },
            },
        }
    );
};

/* ========================= Export ========================= */

module.exports = {
    createSocialCalendarPost,
    findById,
    findByUuid,
    updateSocialCalendarPost,
    deleteSocialCalendarPost,

    // Media
    createSocialCalendarPostMedia,
    bulkCreateSocialCalendarPostMedia,
    getSocialCalendarPostMedia,
    deleteSocialCalendarPostMedia,

    // List and Details
    getSocialCalendarPosts,
    getSocialCalendarPostDetails,

    // Publishing
    getScheduledPostsForPublishing,
    getOverduePosts,
    markOverduePosts,
    markPostAsOverdue,
};
