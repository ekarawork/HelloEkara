
"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable(
            "client_monthly_facebook_reviews",
            {
                id: {
                    type: Sequelize.INTEGER,
                    allowNull: false,
                    autoIncrement: true,
                    primaryKey: true,
                },

                uuid: {
                    type: Sequelize.UUID,
                    allowNull: false,
                    unique: true,
                    defaultValue: Sequelize.UUIDV4,
                },

                client_id: {
                    type: Sequelize.BIGINT.UNSIGNED,
                    allowNull: false,
                    references: {
                        model: "clients",
                        key: "id",
                    },
                    onUpdate: "CASCADE",
                    onDelete: "CASCADE",
                },

                review_month: {
                    type: Sequelize.DATEONLY,
                    allowNull: false,
                    comment: "Monthly feedback period in YYYY-MM-01 format",
                },

                // Website satisfaction rating (1-10)
                rating: {
                    type: Sequelize.TINYINT.UNSIGNED,
                    allowNull: false,
                    comment: "Website satisfaction rating from 1 to 10",
                },

                // Client feedback
                review_text: {
                    type: Sequelize.TEXT,
                    allowNull: false,
                },

                // How client heard about us
                heard_about_us: {
                    type: Sequelize.STRING(100),
                    allowNull: true,
                    defaultValue: null,
                },

                // Selected feedback emoji
                selected_emoji: {
                    type: Sequelize.STRING(30),
                    allowNull: false,
                },

                submitted_at: {
                    type: Sequelize.DATE,
                    allowNull: false,
                    defaultValue: Sequelize.literal(
                        "CURRENT_TIMESTAMP"
                    ),
                },

                created_at: {
                    type: Sequelize.DATE,
                    allowNull: false,
                    defaultValue: Sequelize.literal(
                        "CURRENT_TIMESTAMP"
                    ),
                },

                updated_at: {
                    type: Sequelize.DATE,
                    allowNull: false,
                    defaultValue: Sequelize.literal(
                        "CURRENT_TIMESTAMP"
                    ),
                },
            }
        );

        // One feedback per client per month
        await queryInterface.addConstraint(
            "client_monthly_facebook_reviews",
            {
                fields: [
                    "client_id",
                    "review_month",
                ],
                type: "unique",
                name: "unique_client_facebook_review_month",
            }
        );

        await queryInterface.addIndex(
            "client_monthly_facebook_reviews",
            ["client_id"],
            {
                name: "idx_client_facebook_review_client_id",
            }
        );

        await queryInterface.addIndex(
            "client_monthly_facebook_reviews",
            ["review_month"],
            {
                name: "idx_client_facebook_review_month",
            }
        );
    },

    async down(queryInterface) {
        await queryInterface.dropTable(
            "client_monthly_facebook_reviews"
        );
    },
};
