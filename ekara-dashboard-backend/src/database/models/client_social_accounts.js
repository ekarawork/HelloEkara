
"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class client_social_account extends Model {
    static associate(models) {
      // =========================
      // Social Account belongs to Client
      // =========================

      client_social_account.belongsTo(models.client, {
        foreignKey: "client_id",
        as: "client",
      });

      // =========================
      // Admin who created the account
      // =========================

      client_social_account.belongsTo(models.user, {
        foreignKey: "created_by",
        as: "createdBy",
      });

      // =========================
      // Admin who last updated the account
      // =========================

      client_social_account.belongsTo(models.user, {
        foreignKey: "updated_by",
        as: "updatedBy",
      });

      client_social_account.hasMany(models.social_calendar_post, {
  foreignKey: "social_account_id",
  as: "socialPosts",
});
    }
  }

  client_social_account.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },

      uuid: {
        type: DataTypes.UUID,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
        unique: true,
      },

      // =========================
      // Client Reference
      // =========================

      client_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      // =========================
      // Social Platform
      // =========================

      platform: {
        type: DataTypes.ENUM(
          "instagram",
          "facebook",
          "linkedin",
          "youtube"
        ),
        allowNull: false,
      },

      // =========================
      // Account Details
      // =========================

      platform_user_id: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      username: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      display_name: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      profile_url: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      profile_picture_url: {
        type: DataTypes.STRING(1000),
        allowNull: true,
      },

      // =========================
      // API Connection Details
      // =========================

      access_token_encrypted: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      refresh_token_encrypted: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      token_type: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      token_expires_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      scopes: {
        type: DataTypes.JSON,
        allowNull: true,
      },

      // =========================
      // Connection Status
      // =========================

      status: {
        type: DataTypes.ENUM(
          "pending",
          "connected",
          "expired",
          "disconnected",
          "error"
        ),
        allowNull: false,
        defaultValue: "pending",
      },

      is_primary: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      connected_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      last_synced_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      connection_error: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      // =========================
      // Additional Platform Data
      // =========================

      metadata: {
        type: DataTypes.JSON,
        allowNull: true,
      },

      // =========================
      // Admin Tracking
      // =========================

      created_by: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      updated_by: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
    },
    {
      sequelize,

      modelName: "client_social_account",

      tableName: "client_social_accounts",

      timestamps: true,

      createdAt: "createdAt",

      updatedAt: "updatedAt",

      indexes: [
        {
          name: "idx_client_social_accounts_uuid",
          fields: ["uuid"],
        },
        {
          name: "idx_client_social_accounts_client_id",
          fields: ["client_id"],
        },
        {
          name: "idx_client_social_accounts_platform",
          fields: ["platform"],
        },
        {
          name: "idx_client_social_accounts_status",
          fields: ["status"],
        },
        {
          name: "idx_client_social_accounts_platform_user_id",
          fields: ["platform_user_id"],
        },
        {
          name: "idx_client_social_accounts_client_platform",
          fields: ["client_id", "platform"],
        },
        {
          name: "idx_client_social_accounts_created_by",
          fields: ["created_by"],
        },
        {
          name: "idx_client_social_accounts_updated_by",
          fields: ["updated_by"],
        },
      ],
    }
  );

  return client_social_account;
};
