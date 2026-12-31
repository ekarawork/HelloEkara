
"use strict";

const {
    Model
} = require("sequelize");

module.exports = (sequelize, DataTypes) => {
    class client_monthly_facebook_review extends Model {

        /* =====================================================
           ASSOCIATIONS
        ===================================================== */

        static associate(models) {

            client_monthly_facebook_review.belongsTo(
                models.client,
                {
                    foreignKey: "client_id",
                    as: "client",
                    onDelete: "CASCADE",
                }
            );
        }
    }

    client_monthly_facebook_review.init(
        {
            id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },

            uuid: {
                type: DataTypes.UUID,
                allowNull: false,
                unique: true,
                defaultValue: DataTypes.UUIDV4,
            },

            client_id: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false,
                references: {
                    model: "clients",
                    key: "id",
                },
                onUpdate: "CASCADE",
                onDelete: "CASCADE",
            },

            review_month: {
                type: DataTypes.DATEONLY,
                allowNull: false,
                comment: "Monthly feedback period in YYYY-MM-01 format",
            },

            // Website satisfaction rating (1-10)
            rating: {
                type: DataTypes.TINYINT.UNSIGNED,
                allowNull: false,
                comment: "Website satisfaction rating from 1 to 10",
            },

            // Client written feedback
            review_text: {
                type: DataTypes.TEXT,
                allowNull: false,
            },

            // How client heard about us
            heard_about_us: {
                type: DataTypes.STRING(100),
                allowNull: true,
                defaultValue: null,
            },

            // Selected feedback emoji
            selected_emoji: {
                type: DataTypes.STRING(30),
                allowNull: false,
            },

            submitted_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
        },
        {
            sequelize,
            modelName: "client_monthly_facebook_review",
            tableName: "client_monthly_facebook_reviews",
            timestamps: true,
            underscored: true,

            indexes: [
                {
                    unique: true,
                    fields: [
                        "client_id",
                        "review_month",
                    ],
                    name: "unique_client_facebook_review_month",
                },
                {
                    fields: ["client_id"],
                    name: "idx_client_facebook_review_client_id",
                },
                {
                    fields: ["review_month"],
                    name: "idx_client_facebook_review_month",
                },
            ],
        }
    );

    return client_monthly_facebook_review;
};
