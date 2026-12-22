
"use strict";

const {
  Model
} = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class employee_task extends Model {
    /**
     * Helper method for defining associations.
     */
    static associate(models) {

      // ========================= EMPLOYEE =========================

      employee_task.belongsTo(models.employee, {
        foreignKey: "employee_id",
        as: "employee",
      });

      // ========================= CREATED BY =========================

      employee_task.belongsTo(models.user, {
        foreignKey: "created_by",
        as: "createdBy",
      });

      // ========================= UPDATED BY =========================

      employee_task.belongsTo(models.user, {
        foreignKey: "updated_by",
        as: "updatedBy",
      });

            // ========================= OVERDUE REVIEWED BY =========================

      employee_task.belongsTo(models.user, {
        foreignKey: "overdue_reviewed_by",
        as: "overdueReviewedBy",
      });
    }
  }

  employee_task.init(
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

      // ========================= EMPLOYEE =========================

      employee_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      // ========================= BASIC INFORMATION =========================

      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      // ========================= CATEGORY =========================

      category: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      // ========================= PRIORITY =========================

      priority: {
        type: DataTypes.ENUM(
          "LOW",
          "MEDIUM",
          "HIGH",
          "URGENT"
        ),
        allowNull: false,
        defaultValue: "MEDIUM",
      },

      // ========================= STATUS =========================

      status: {
        type: DataTypes.ENUM(
          "PENDING",
          "IN_PROGRESS",
          "COMPLETED",
          "OVERDUE",
          "CANCELLED"
        ),
        allowNull: false,
        defaultValue: "PENDING",
      },

      // ========================= SCHEDULE =========================

      task_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      due_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      reminder_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      // ========================= COMPLETION =========================

      completed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      // ========================= NOTES =========================

      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

            // ========================= OVERDUE REVIEW =========================

      overdue_reason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      overdue_reason_submitted_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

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

      // ========================= AUDIT =========================

      created_by: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      updated_by: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      // ========================= SOFT DELETE =========================

      deleted_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "employee_task",
      tableName: "employee_tasks",

      timestamps: true,

      paranoid: true,
      deletedAt: "deleted_at",

      createdAt: "createdAt",
      updatedAt: "updatedAt",

      indexes: [
        {
          name: "idx_employee_tasks_uuid",
          fields: ["uuid"],
        },
        {
          name: "idx_employee_tasks_employee_id",
          fields: ["employee_id"],
        },
        {
          name: "idx_employee_tasks_title",
          fields: ["title"],
        },
        {
          name: "idx_employee_tasks_category",
          fields: ["category"],
        },
        {
          name: "idx_employee_tasks_priority",
          fields: ["priority"],
        },
        {
          name: "idx_employee_tasks_status",
          fields: ["status"],
        },
        {
          name: "idx_employee_tasks_task_date",
          fields: ["task_date"],
        },
        {
          name: "idx_employee_tasks_due_date",
          fields: ["due_date"],
        },
        {
          name: "idx_employee_tasks_completed_at",
          fields: ["completed_at"],
        },
        {
          name: "idx_employee_tasks_created_by",
          fields: ["created_by"],
        },
        {
          name: "idx_employee_tasks_updated_by",
          fields: ["updated_by"],
        },
        {
          name: "idx_employee_tasks_deleted_at",
          fields: ["deleted_at"],
        },
        {
          name: "idx_employee_tasks_employee_status",
          fields: ["employee_id", "status"],
        },
        {
          name: "idx_employee_tasks_employee_task_date",
          fields: ["employee_id", "task_date"],
        },
        {
          name: "idx_employee_tasks_employee_due_date",
          fields: ["employee_id", "due_date"],
        },
        {
          name: "idx_employee_tasks_employee_completed_at",
          fields: ["employee_id", "completed_at"],
        },
      ],
    }
  );

  return employee_task;
};
