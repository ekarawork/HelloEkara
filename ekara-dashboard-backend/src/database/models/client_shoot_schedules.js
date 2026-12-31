"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class client_shoot_schedule extends Model {
    static associate(models) {
      // =========================
      // Client Reference
      // =========================

      client_shoot_schedule.belongsTo(models.client, {
        foreignKey: "client_id",
        as: "client",
      });

      // =========================
      // Team Member Reference
      // =========================

      client_shoot_schedule.belongsTo(models.employee, {
        foreignKey: "employee_id",
        as: "employee",
      });

      // =========================
      // Admin Who Created Schedule
      // =========================

      client_shoot_schedule.belongsTo(models.user, {
        foreignKey: "created_by",
        as: "createdBy",
      });

      // =========================
      // Admin Who Updated Schedule
      // =========================

      client_shoot_schedule.belongsTo(models.user, {
        foreignKey: "updated_by",
        as: "updatedBy",
      });
    }
  }

  client_shoot_schedule.init(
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
      // Team Member Reference
      // =========================

      employee_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      // =========================
      // Shoot Date
      // =========================

      start_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      end_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      // =========================
      // Shoot Time
      // =========================

      start_time: {
        type: DataTypes.TIME,
        allowNull: false,
      },

      end_time: {
        type: DataTypes.TIME,
        allowNull: false,
      },

      // =========================
      // Shoot Notes
      // =========================

      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      // =========================
      // Shoot Status
      // =========================

      status: {
        type: DataTypes.ENUM(
          "pending",
          "confirmed",
          "delayed",
          "completed",
          "cancelled"
        ),
        allowNull: false,
        defaultValue: "pending",
      },

      // =========================
      // Cancellation Details
      // =========================

      cancellation_reason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      cancelled_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      // =========================
      // Status Tracking
      // =========================

      confirmed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      completed_at: {
        type: DataTypes.DATE,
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

      modelName: "client_shoot_schedule",

      tableName: "client_shoot_schedules",

      timestamps: true,

      createdAt: "createdAt",

      updatedAt: "updatedAt",

      indexes: [
        {
          name: "idx_client_shoot_schedules_uuid",
          fields: ["uuid"],
        },
        {
          name: "idx_client_shoot_schedules_start_date",
          fields: ["start_date"],
        },
        {
          name: "idx_client_shoot_schedules_end_date",
          fields: ["end_date"],
        },
        {
          name: "idx_client_shoot_schedules_status",
          fields: ["status"],
        },
        {
          name: "idx_client_shoot_schedules_created_by",
          fields: ["created_by"],
        },
        {
          name: "idx_client_shoot_schedules_updated_by",
          fields: ["updated_by"],
        },
        {
          name: "idx_client_shoot_schedules_client_date",
          fields: ["client_id", "start_date"],
        },
        {
          name: "idx_client_shoot_schedules_employee_date",
          fields: ["employee_id", "start_date"],
        },
        {
          name: "idx_client_shoot_schedules_status_date",
          fields: ["status", "start_date"],
        },
      ],
    }
  );

  return client_shoot_schedule;
};