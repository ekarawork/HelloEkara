
"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("social_calendar_post_media", {
            // Primary Key
            id: {
                type: Sequelize.BIGINT.UNSIGNED,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },

            // UUID
            uuid: {
                type: Sequelize.UUID,
                allowNull: false,
                unique: true,
                defaultValue: Sequelize.UUIDV4,
            },

            // Parent Social Calendar Post
            social_calendar_post_id: {
                type: Sequelize.BIGINT.UNSIGNED,
                allowNull: false,
                references: {
                    model: "social_calendar_posts",
                    key: "id",
                },
                onUpdate: "CASCADE",
                onDelete: "CASCADE",
            },

            // Media Type
            media_type: {
                type: Sequelize.ENUM(
                    "thumbnail",
                    "image",
                    "video"
                ),
                allowNull: false,
            },

            // Cloudinary File URL
            file_url: {
                type: Sequelize.STRING(2048),
                allowNull: false,
            },

            // Cloudinary Public ID
            public_id: {
                type: Sequelize.STRING(255),
                allowNull: false,
            },

            // MIME Type
            mime_type: {
                type: Sequelize.STRING(100),
                allowNull: true,
            },

            // File Size in Bytes
            file_size: {
                type: Sequelize.BIGINT.UNSIGNED,
                allowNull: true,
            },

            // Display Order
            sort_order: {
                type: Sequelize.INTEGER,
                allowNull: false,
                defaultValue: 0,
            },

            // Timestamps
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
            },

            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal(
                    "CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
                ),
            },
        });

        // Indexes
        await queryInterface.addIndex(
            "social_calendar_post_media",
            ["social_calendar_post_id"],
            {
                name: "idx_social_calendar_post_media_post_id",
            }
        );

        await queryInterface.addIndex(
            "social_calendar_post_media",
            ["social_calendar_post_id", "media_type", "sort_order"],
            {
                name: "idx_social_calendar_post_media_type_order",
            }
        );
    },

    async down(queryInterface) {
        await queryInterface.dropTable("social_calendar_post_media");

        // Remove ENUM type where supported by the database dialect.
        // MySQL removes the ENUM with the table.
    },
};
