
"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class social_calendar_live extends Model {
    static associate(models) {
      // =========================
      // Live belongs to employee
      // =========================

      social_calendar_live.belongsTo(models.employee, {
        foreignKey: "employee_id",
        as: "employee",
      });

      // =========================
      // User who created the live
      // =========================

      social_calendar_live.belongsTo(models.user, {
        foreignKey: "created_by",
        as: "createdBy",
      });

      // =========================
      // User who last updated the live
      // =========================

      social_calendar_live.belongsTo(models.user, {
        foreignKey: "updated_by",
        as: "updatedBy",
      });
    }
  }

  social_calendar_live.init(
    {
      // =========================
      // Primary ID
      // =========================

      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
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
      // Employee
      // =========================

      employee_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      // =========================
      // Live Date
      // =========================

      post_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      // =========================
      // Platform
      // =========================

      platform: {
        type: DataTypes.ENUM(
          "meta",
          "google"
        ),
        allowNull: false,
      },

      // =========================
      // Notes
      // =========================

      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      // =========================
      // Status
      // =========================

      status: {
        type: DataTypes.ENUM(
          "planned",
          "live",
          "completed",
          "cancelled",
          "Overdue"
        ),
        allowNull: false,
        defaultValue: "planned",
      },

      // =========================
      // Admin / Employee Tracking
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

      modelName: "social_calendar_live",

      tableName: "social_calendar_lives",

      timestamps: true,

      createdAt: "createdAt",

      updatedAt: "updatedAt",

      indexes: [
        {
          name: "idx_social_calendar_lives_uuid",
          fields: ["uuid"],
        },
        {
          name: "idx_social_calendar_lives_employee_id",
          fields: ["employee_id"],
        },
        {
          name: "idx_social_calendar_lives_post_date",
          fields: ["post_date"],
        },
        {
          name: "idx_social_calendar_lives_platform",
          fields: ["platform"],
        },
        {
          name: "idx_social_calendar_lives_status",
          fields: ["status"],
        },
        {
          name: "idx_social_calendar_lives_created_by",
          fields: ["created_by"],
        },
        {
          name: "idx_social_calendar_lives_updated_by",
          fields: ["updated_by"],
        },
        {
          name: "idx_social_calendar_lives_employee_date",
          fields: ["employee_id", "post_date"],
        },
        {
          name: "idx_social_calendar_lives_status_date",
          fields: ["status", "post_date"],
        },
      ],
    }
  );

  return social_calendar_live;
};
