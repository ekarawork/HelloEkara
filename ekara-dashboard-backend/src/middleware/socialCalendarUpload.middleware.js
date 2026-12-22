
"use strict";

const multer = require("multer");

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

const allowedImageTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

const allowedVideoTypes = [
    "video/mp4",
    "video/webm",
    "video/quicktime",
];

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: MAX_VIDEO_SIZE,
        files: 22,
    },

    fileFilter(req, file, cb) {
        const isImage = allowedImageTypes.includes(
            file.mimetype
        );

        const isVideo = allowedVideoTypes.includes(
            file.mimetype
        );

        if (
            file.fieldname === "thumbnail" ||
            file.fieldname === "images"
        ) {
            if (!isImage) {
                return cb(
                    new Error(
                        "Only JPG, PNG and WEBP images are allowed."
                    )
                );
            }

            return cb(null, true);
        }

        if (file.fieldname === "video") {
            if (!isVideo) {
                return cb(
                    new Error(
                        "Only MP4, WEBM and MOV videos are allowed."
                    )
                );
            }

            return cb(null, true);
        }

        return cb(
            new Error(
                `Unexpected social calendar file field: ${file.fieldname}`
            )
        );
    },
});

// Validate individual file sizes after Multer parsing.
const validateSocialCalendarFileSizes = (
    req,
    res,
    next
) => {
    const files = req.files || {};

    const allImages = [
        ...(files.thumbnail || []),
        ...(files.images || []),
    ];

    const videos = files.video || [];

    const oversizedImage = allImages.some(
        (file) => file.size > MAX_IMAGE_SIZE
    );

    if (oversizedImage) {
        const error = new Error(
            "Each image must not exceed 10 MB."
        );
        error.statusCode = 413;
        return next(error);
    }

    const oversizedVideo = videos.some(
        (file) => file.size > MAX_VIDEO_SIZE
    );

    if (oversizedVideo) {
        const error = new Error(
            "Video must not exceed 100 MB."
        );
        error.statusCode = 413;
        return next(error);
    }

    next();
};

module.exports = {
    upload,
    validateSocialCalendarFileSizes,
};
