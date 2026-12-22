
'use strict';

const {
  Model,
} = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class employee_leave extends Model {
    static associate(models) {

      // Employee who requested the leave
      employee_leave.belongsTo(models.employee, {
        foreignKey: 'employee_id',
        as: 'employee',
      });

      // Admin who approved the leave
      employee_leave.belongsTo(models.user, {
        foreignKey: 'approved_by',
        as: 'approvedBy',
      });

      // Admin who rejected the leave
      employee_leave.belongsTo(models.user, {
        foreignKey: 'rejected_by',
        as: 'rejectedBy',
      });
    }
  }

  employee_leave.init(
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

      employee_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      leave_type: {
        type: DataTypes.ENUM(
          'CASUAL',
          'SICK',
          'EARNED',
          'UNPAID',
          'EMERGENCY',
          'OTHER'
        ),
        allowNull: false,
      },

      duration_type: {
        type: DataTypes.ENUM(
          'FULL_DAY',
          'HALF_DAY',
          'HOURLY'
        ),
        allowNull: false,
        defaultValue: 'FULL_DAY',
      },

      start_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      end_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      half_day_session: {
        type: DataTypes.ENUM(
          'FIRST_HALF',
          'SECOND_HALF'
        ),
        allowNull: true,
      },

      start_time: {
        type: DataTypes.TIME,
        allowNull: true,
      },

      end_time: {
        type: DataTypes.TIME,
        allowNull: true,
      },

      hours: {
        type: DataTypes.DECIMAL(4, 2),
        allowNull: true,
      },

      total_days: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 1,
      },

      reason: {
        type: DataTypes.TEXT,
        allowNull: false,
      },

      attachment: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      status: {
        type: DataTypes.ENUM(
          'PENDING',
          'APPROVED',
          'REJECTED',
          'CANCELLED'
        ),
        allowNull: false,
        defaultValue: 'PENDING',
      },

      admin_remarks: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      approved_by: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      approved_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      rejected_by: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      rejected_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      deleted_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'employee_leave',
      tableName: 'employee_leaves',

      timestamps: true,

      paranoid: true,
      deletedAt: 'deleted_at',

      createdAt: 'createdAt',
      updatedAt: 'updatedAt',

      indexes: [
        {
          name: 'idx_employee_leaves_uuid',
          fields: ['uuid'],
        },
        {
          name: 'idx_employee_leaves_employee_id',
          fields: ['employee_id'],
        },
        {
          name: 'idx_employee_leaves_leave_type',
          fields: ['leave_type'],
        },
        {
          name: 'idx_employee_leaves_duration_type',
          fields: ['duration_type'],
        },
        {
          name: 'idx_employee_leaves_date_range',
          fields: ['start_date', 'end_date'],
        },
        {
          name: 'idx_employee_leaves_status',
          fields: ['status'],
        },
        {
          name: 'idx_employee_leaves_approved_by',
          fields: ['approved_by'],
        },
        {
          name: 'idx_employee_leaves_rejected_by',
          fields: ['rejected_by'],
        },
        {
          name: 'idx_employee_leaves_deleted_at',
          fields: ['deleted_at'],
        },
      ],
    }
  );

  return employee_leave;
};
