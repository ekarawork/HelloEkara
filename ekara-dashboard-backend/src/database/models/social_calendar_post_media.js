
"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
    class social_calendar_post_media extends Model {
        static associate(models) {
            // =========================
            // Media belongs to Social Calendar Post
            // =========================

            social_calendar_post_media.belongsTo(
                models.social_calendar_post,
                {
                    foreignKey: "social_calendar_post_id",
                    as: "post",
                }
            );
        }
    }

    social_calendar_post_media.init(
        {
            // =========================
            // Primary Key
            // =========================

            id: {
                type: DataTypes.BIGINT.UNSIGNED,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },

            // =========================
            // UUID
            // =========================

            uuid: {
                type: DataTypes.UUID,
                allowNull: false,
                defaultValue: DataTypes.UUIDV4,
                unique: true,
            },

            // =========================
            // Parent Social Calendar Post
            // =========================

            social_calendar_post_id: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false,
            },

            // =========================
            // Media Type
            // =========================

            media_type: {
                type: DataTypes.ENUM(
                    "thumbnail",
                    "image",
                    "video"
                ),
                allowNull: false,
            },

            // =========================
            // Cloudinary File URL
            // =========================

            file_url: {
                type: DataTypes.STRING(2048),
                allowNull: false,
            },

            // =========================
            // Cloudinary Public ID
            // =========================

            public_id: {
                type: DataTypes.STRING(255),
                allowNull: false,
            },

            // =========================
            // File Information
            // =========================

            mime_type: {
                type: DataTypes.STRING(100),
                allowNull: true,
            },

            file_size: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: true,
            },

            // =========================
            // Media Display Order
            // =========================

            sort_order: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0,
            },
        },
        {
            sequelize,

            modelName: "social_calendar_post_media",

            tableName: "social_calendar_post_media",

            timestamps: true,

            createdAt: "createdAt",

            updatedAt: "updatedAt",

            indexes: [
                {
                    name: "idx_social_calendar_post_media_uuid",
                    fields: ["uuid"],
                },
                {
                    name: "idx_social_calendar_post_media_post_id",
                    fields: ["social_calendar_post_id"],
                },
                {
                    name: "idx_social_calendar_post_media_type_order",
                    fields: [
                        "social_calendar_post_id",
                        "media_type",
                        "sort_order",
                    ],
                },
            ],
        }
    );

    return social_calendar_post_media;
};
