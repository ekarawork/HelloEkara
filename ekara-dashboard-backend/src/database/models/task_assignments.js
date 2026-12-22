"use strict";

const {
  Model
} = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class task_assignment extends Model {
    /**
     * Helper method for defining associations.
     */
    static associate(models) {

      // ========================= TASK =========================

      task_assignment.belongsTo(models.task, {
        foreignKey: "task_id",
        as: "task",
      });

      // ========================= EMPLOYEE =========================

      task_assignment.belongsTo(models.employee, {
        foreignKey: "employee_id",
        as: "employee",
      });

      // ========================= ASSIGNED BY =========================

      task_assignment.belongsTo(models.user, {
        foreignKey: "assigned_by",
        as: "assignedBy",
      });

      // ========================= OVERDUE REVIEWED BY =========================

      task_assignment.belongsTo(models.user, {
          foreignKey: "overdue_reviewed_by",
          as: "overdueReviewedBy",
      });
    }
  }

  task_assignment.init(
    {
      // ========================= PRIMARY KEY =========================

      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },

      // ========================= UUID =========================

      uuid: {
        type: DataTypes.UUID,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
        unique: true,
      },

      // ========================= TASK =========================

      task_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      // ========================= EMPLOYEE =========================

      employee_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      // ========================= ASSIGNED BY =========================

      assigned_by: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      // ========================= ASSIGNED AT =========================

      assigned_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },

      // ========================= OVERDUE REASON =========================

      overdue_reason: {
          type: DataTypes.TEXT,
          allowNull: true,
      },

      overdue_reason_submitted_at: {
          type: DataTypes.DATE,
          allowNull: true,
      },

      // ========================= OVERDUE REVIEW =========================

      overdue_review_status: {
          type: DataTypes.ENUM(
              "PENDING",
              "VALID",
              "INVALID"
          ),
          allowNull: true,
          defaultValue: null,
      },

      overdue_admin_remark: {
          type: DataTypes.TEXT,
          allowNull: true,
      },

      overdue_reviewed_by: {
          type: DataTypes.BIGINT.UNSIGNED,
          allowNull: true,
      },

      overdue_reviewed_at: {
          type: DataTypes.DATE,
          allowNull: true,
      },


      // ========================= INDIVIDUAL STATUS =========================

      status: {
        type: DataTypes.ENUM(
          "TODO",
          "IN_PROGRESS",
          "IN_REVIEW",
          "COMPLETED",
          "OVERDUE"
        ),
        allowNull: false,
        defaultValue: "TODO",
      },

      // ========================= INDIVIDUAL PROGRESS =========================

      progress: {
        type: DataTypes.TINYINT.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },

      // ========================= INDIVIDUAL COMPLETION =========================

      completed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },


    },
    {
      sequelize,
      modelName: "task_assignment",
      tableName: "task_assignments",

      timestamps: true,

      createdAt: "createdAt",
      updatedAt: "updatedAt",

      indexes: [
        {
          name: "idx_task_assignments_uuid",
          fields: ["uuid"],
        },
        {
          name: "idx_task_assignments_task_id",
          fields: ["task_id"],
        },
        {
          name: "idx_task_assignments_employee_id",
          fields: ["employee_id"],
        },
        {
          name: "idx_task_assignments_assigned_by",
          fields: ["assigned_by"],
        },
        {
          name: "idx_task_assignments_task_employee",
          fields: ["task_id", "employee_id"],
          unique: true,
        },
        {
          name: "idx_task_assignments_overdue_review_status",
          fields: ["overdue_review_status"],
        },
        {
            name: "idx_task_assignments_overdue_reviewed_by",
            fields: ["overdue_reviewed_by"],
        },
      ],
    }
  );

  return task_assignment;
};