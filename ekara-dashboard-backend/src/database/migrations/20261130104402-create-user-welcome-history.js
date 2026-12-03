
"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("user_welcome_history", {
            id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
            },

           user_id: {
                type: Sequelize.BIGINT.UNSIGNED,
                allowNull: false,
                references: {
                    model: "users",
                    key: "id",
                },
                onUpdate: "CASCADE",
                onDelete: "CASCADE",
            },

            welcome_type: {
                type: Sequelize.ENUM("FIRST_LOGIN", "MONTHLY"),
                allowNull: false,
            },

            period_key: {
                type: Sequelize.STRING(20),
                allowNull: false,
                comment: "FIRST_LOGIN or completed month in YYYY-MM format",
            },

            shown_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
            },

            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
            },

            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
            },
        });

        await queryInterface.addConstraint("user_welcome_history", {
            fields: ["user_id", "welcome_type", "period_key"],
            type: "unique",
            name: "unique_user_welcome_period",
        });

        await queryInterface.addIndex("user_welcome_history", ["user_id"], {
            name: "idx_user_welcome_history_user_id",
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("user_welcome_history");
    },
};
