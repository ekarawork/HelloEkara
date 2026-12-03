
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class team_member extends Model {
    static associate(models) {
      // Team relation
      team_member.belongsTo(models.team, {
        foreignKey: 'team_id',
        as: 'team',
      });

      // Employee relation
      team_member.belongsTo(models.employee, {
        foreignKey: 'employee_id',
        as: 'employee',
      });

      // Admin who added the employee
      team_member.belongsTo(models.user, {
        foreignKey: 'added_by',
        as: 'addedBy',
      });
    }
  }

  team_member.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },

      team_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      employee_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      added_by: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'team_member',
      tableName: 'team_members',

      timestamps: true,

      createdAt: 'createdAt',
      updatedAt: 'updatedAt',

      indexes: [
        {
          name: 'uq_team_members_team_employee',
          unique: true,
          fields: ['team_id', 'employee_id'],
        },
        {
          name: 'idx_team_members_team_id',
          fields: ['team_id'],
        },
        {
          name: 'idx_team_members_employee_id',
          fields: ['employee_id'],
        },
        {
          name: 'idx_team_members_added_by',
          fields: ['added_by'],
        },
      ],
    }
  );

  return team_member;
};
