
'use strict';

const {
  Model,
} = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class employee_attendance extends Model {
    static associate(models) {

      // Employee whose attendance is recorded
      employee_attendance.belongsTo(models.employee, {
        foreignKey: 'employee_id',
        as: 'employee',
      });

      // Attendance sessions
      employee_attendance.hasMany(
        models.employee_attendance_session,
        {
          foreignKey: 'attendance_id',
          as: 'sessions',
        }
      );
    }
  }

  employee_attendance.init(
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

      attendance_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM(
          'WORKING',
          'COMPLETED'
        ),
        allowNull: false,
        defaultValue: 'WORKING',
      },

      total_working_seconds: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },

      first_check_in_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },

      last_check_out_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'employee_attendance',
      tableName: 'employee_attendances',

      timestamps: true,

      createdAt: 'createdAt',
      updatedAt: 'updatedAt',

      indexes: [
        {
          name: 'idx_employee_attendances_uuid',
          unique: true,
          fields: ['uuid'],
        },
        {
          name: 'idx_employee_attendances_employee_id',
          fields: ['employee_id'],
        },
        {
          name: 'idx_employee_attendances_date',
          fields: ['attendance_date'],
        },
        {
          name: 'idx_employee_attendances_status',
          fields: ['status'],
        },
        {
          name: 'idx_employee_attendances_employee_date',
          unique: true,
          fields: ['employee_id', 'attendance_date'],
        },
      ],
    }
  );

  return employee_attendance;
};
