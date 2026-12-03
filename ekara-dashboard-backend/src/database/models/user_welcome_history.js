
"use strict";

const {
    Model
} = require("sequelize");

module.exports = (sequelize, DataTypes) => {
    class user_welcome_history extends Model {
        /**
         * Define model associations.
         * The models/index.js file calls this method automatically.
         */
        static associate(models) {
            // ========================= User =========================

            user_welcome_history.belongsTo(models.user, {
                foreignKey: "user_id",
                as: "user",
                onDelete: "CASCADE",
            });
        }
    }

    user_welcome_history.init(
        {
            id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },

            user_id: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false,
                references: {
                    model: "users",
                    key: "id",
                },
                onUpdate: "CASCADE",
                onDelete: "CASCADE",
            },

            welcome_type: {
                type: DataTypes.ENUM("FIRST_LOGIN", "MONTHLY"),
                allowNull: false,
            },

            period_key: {
                type: DataTypes.STRING(20),
                allowNull: false,
                comment: "FIRST_LOGIN or completed month in YYYY-MM format",
            },

            shown_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
        },
        {
            sequelize,
            modelName: "user_welcome_history",
            tableName: "user_welcome_history",
            timestamps: true,
            underscored: true,
            indexes: [
                {
                    unique: true,
                    fields: ["user_id", "welcome_type", "period_key"],
                    name: "unique_user_welcome_period",
                },
                {
                    fields: ["user_id"],
                    name: "idx_user_welcome_history_user_id",
                },
            ],
        }
    );

    return user_welcome_history;
};
