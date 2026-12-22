
"use strict";

const cloudinary = require("../../database/config/cloudinary");
const ApiError = require("../../utils/ApiError");

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

const uploadToCloudinary = (file, folder, resourceType) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: resourceType,
                resource_type_options:
                    resourceType === "video"
                        ? { max_file_size: MAX_VIDEO_SIZE }
                        : undefined,
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        stream.end(file.buffer);
    });
};

const uploadSocialCalendarMedia = async (files = {}, baseFolder = "social-calendar") => {
    const uploadedMedia = [];

    try {
        const thumbnail = files.thumbnail?.[0];
        const video = files.video?.[0];
        const images = files.images || [];

        if (thumbnail) {
            if (thumbnail.size > MAX_IMAGE_SIZE) {
                throw new ApiError(400, "Thumbnail cannot exceed 10 MB.");
            }

            const result = await uploadToCloudinary(
                thumbnail,
                `${baseFolder}/thumbnails`,
                "image"
            );

            uploadedMedia.push({
                media_type: "thumbnail",
                file_url: result.secure_url,
                public_id: result.public_id,
                mime_type: thumbnail.mimetype,
                file_size: thumbnail.size,
            });
        }

        for (const image of images) {
            if (image.size > MAX_IMAGE_SIZE) {
                throw new ApiError(400, "Each image cannot exceed 10 MB.");
            }

            const result = await uploadToCloudinary(
                image,
                `${baseFolder}/images`,
                "image"
            );

            uploadedMedia.push({
                media_type: "image",
                file_url: result.secure_url,
                public_id: result.public_id,
                mime_type: image.mimetype,
                file_size: image.size,
            });
        }

        if (video) {
            if (video.size > MAX_VIDEO_SIZE) {
                throw new ApiError(400, "Video cannot exceed 100 MB.");
            }

            const result = await uploadToCloudinary(
                video,
                `${baseFolder}/videos`,
                "video"
            );

            uploadedMedia.push({
                media_type: "video",
                file_url: result.secure_url,
                public_id: result.public_id,
                mime_type: video.mimetype,
                file_size: video.size,
            });
        }

        return uploadedMedia;
    } catch (error) {
        // Remove files already uploaded if a later upload fails.
        await Promise.allSettled(
            uploadedMedia.map((item) =>
                cloudinary.uploader.destroy(item.public_id, {
                    resource_type:
                        item.media_type === "video" ? "video" : "image",
                })
            )
        );

        throw error;
    }
};

module.exports = {
    uploadSocialCalendarMedia,
};
