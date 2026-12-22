
'use strict';

const {
  Model,
} = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class employee_attendance_session extends Model {
    static associate(models) {

      // Parent daily attendance
      employee_attendance_session.belongsTo(
        models.employee_attendance,
        {
          foreignKey: 'attendance_id',
          as: 'attendance',
        }
      );
    }
  }

  employee_attendance_session.init(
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

      attendance_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      check_in_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },

      check_out_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      working_seconds: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      sequelize,
      modelName: 'employee_attendance_session',
      tableName: 'employee_attendance_sessions',

      timestamps: true,

      createdAt: 'createdAt',
      updatedAt: 'updatedAt',

      indexes: [
        {
          name: 'idx_employee_attendance_sessions_uuid',
          unique: true,
          fields: ['uuid'],
        },
        {
          name: 'idx_employee_attendance_sessions_attendance_id',
          fields: ['attendance_id'],
        },
        {
          name: 'idx_employee_attendance_sessions_check_in',
          fields: ['check_in_at'],
        },
        {
          name: 'idx_employee_attendance_sessions_check_out',
          fields: ['check_out_at'],
        },
      ],
    }
  );

  return employee_attendance_session;
};
