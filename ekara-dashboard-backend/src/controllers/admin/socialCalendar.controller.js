
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");
const {
    uploadSocialCalendarMedia,
} = require("../../services/admin/socialCalendarMedia.service");

const cloudinary = require("../../database/config/cloudinary");
const {
    adminSocialCalendarService,
} = require("../../services/index");

const {
    createSocialCalendarSchema,
    updateSocialCalendarSchema,
    getSocialCalendarListSchema,
    scheduleSocialCalendarSchema,
    getClientSocialAccountsSchema,
} = require("../../validations/admin/socialCalendar.validation");

/* ========================= Cloudinary Cleanup ========================= */

const cleanupUploadedMedia = async (media = []) => {
    if (!media.length) return;

    await Promise.allSettled(
        media.map((item) =>
            cloudinary.uploader.destroy(item.public_id, {
                resource_type:
                    item.media_type === "video" ? "video" : "image",
            })
        )
    );
};

/* ========================= Create Social Calendar Post ========================= */

const createSocialCalendarPost = asyncHandler(async (req, res) => {

    const { error, value } = createSocialCalendarSchema.validate(
        req.body,
        {
            abortEarly: true,
            convert: true,
        }
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    let uploadedMedia = [];

    try {
        // Upload selected files to Cloudinary
        uploadedMedia = await uploadSocialCalendarMedia(
            req.files || {},
            "social-calendar"
        );

        // Pass uploaded media metadata to service
        const socialCalendarPost =
            await adminSocialCalendarService.createSocialCalendarPost(
                {
                    ...value,
                    media: uploadedMedia,
                },
                req.user.id
            );

        return ResponseHelper.success(
            res,
            "Social calendar post created successfully.",
            socialCalendarPost,
            201
        );
    } catch (error) {
        // Cleanup newly uploaded Cloudinary files on failure
        await cleanupUploadedMedia(uploadedMedia);

        throw error;
    }
});

/* ========================= Get Social Calendar Posts ========================= */

// Get/list social calendar posts
const getSocialCalendarPosts = asyncHandler(async (req, res) => {
    const { error, value } = getSocialCalendarListSchema.validate(
        req.query,
        {
            abortEarly: true,
            convert: true,
        }
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const socialCalendarPosts =
        await adminSocialCalendarService.getSocialCalendarPosts(
            value
        );

    return ResponseHelper.success(
        res,
        "Social calendar posts fetched successfully.",
        {
            rows: socialCalendarPosts,
        }
    );
});

/* ========================= Get Social Calendar Post ========================= */

// Get social calendar post details
const getSocialCalendarPost = asyncHandler(async (req, res) => {
    const socialCalendarPost =
        await adminSocialCalendarService.getSocialCalendarPost(
            req.params.uuid
        );

    return ResponseHelper.success(
        res,
        "Social calendar post fetched successfully.",
        socialCalendarPost
    );
});

/* ========================= Update Social Calendar Post ========================= */

const updateSocialCalendarPost = asyncHandler(async (req, res) => {
    const { error, value } = updateSocialCalendarSchema.validate(
        req.body,
        {
            abortEarly: true,
            convert: true,
        }
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    let uploadedMedia = [];

    try {
        // Upload newly selected files to Cloudinary
        uploadedMedia = await uploadSocialCalendarMedia(
            req.files || {},
            "social-calendar"
        );

        // Only replace media when new files were uploaded.
        const payload = {
            ...value,
        };

        if (uploadedMedia.length > 0) {
            payload.media = uploadedMedia;
        }

        const socialCalendarPost =
            await adminSocialCalendarService.updateSocialCalendarPost(
                req.params.uuid,
                payload,
                req.user.id
            );

        return ResponseHelper.success(
            res,
            "Social calendar post updated successfully.",
            socialCalendarPost
        );
    } catch (error) {
        // Cleanup only newly uploaded files on failure
        await cleanupUploadedMedia(uploadedMedia);

        throw error;
    }
});

/* ========================= Schedule Social Calendar Post ========================= */

// Schedule an approved social calendar post
const scheduleSocialCalendarPost = asyncHandler(async (req, res) => {
    const { error, value } = scheduleSocialCalendarSchema.validate(
        req.body,
        {
            abortEarly: true,
            convert: true,
        }
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const socialCalendarPost =
        await adminSocialCalendarService.scheduleSocialCalendarPost(
            req.params.uuid,
            value.scheduled_at,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Social calendar post scheduled successfully.",
        socialCalendarPost
    );
});

/* ========================= Delete Social Calendar Post ========================= */

// Permanently delete social calendar post
const deleteSocialCalendarPost = asyncHandler(async (req, res) => {
    await adminSocialCalendarService.deleteSocialCalendarPost(
        req.params.uuid
    );

    return ResponseHelper.success(
        res,
        "Social calendar post permanently deleted."
    );
});

/* ========================= Mark Social Calendar Post as Published ========================= */

// Admin confirms that the scheduled post has actually been published
const publishSocialCalendarPost = asyncHandler(async (req, res) => {
    const socialCalendarPost =
        await adminSocialCalendarService.publishSocialCalendarPost(
            req.params.uuid,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Social calendar post marked as published successfully.",
        socialCalendarPost
    );
});

/* ========================= Get Client Social Accounts ========================= */

// Get social media accounts of selected client
const getClientSocialAccounts = asyncHandler(async (req, res) => {
    const { error, value } = getClientSocialAccountsSchema.validate(
        req.query,
        {
            abortEarly: true,
            convert: true,
        }
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const socialAccounts =
        await adminSocialCalendarService.getClientSocialAccounts(
            value
        );

    return ResponseHelper.success(
        res,
        "Client social media accounts fetched successfully.",
        {
            rows: socialAccounts,
        }
    );
});
/* ========================= Export ========================= */

module.exports = {
    createSocialCalendarPost,
    getSocialCalendarPosts,
    getSocialCalendarPost,
    updateSocialCalendarPost,
    scheduleSocialCalendarPost,
    deleteSocialCalendarPost,
    publishSocialCalendarPost,
    getClientSocialAccounts,
};