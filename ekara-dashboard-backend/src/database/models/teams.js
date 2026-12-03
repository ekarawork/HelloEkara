
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class team extends Model {
    static associate(models) {
      // Admin who created the team
      team.belongsTo(models.user, {
        foreignKey: 'created_by',
        as: 'createdBy',
      });

      // Admin who last updated the team
      team.belongsTo(models.user, {
        foreignKey: 'updated_by',
        as: 'updatedBy',
      });

      // Team members relation
      team.hasMany(models.team_member, {
        foreignKey: 'team_id',
        as: 'teamMembers',
        onDelete: 'CASCADE',
        hooks: true,
      });

      // Many-to-many employee relation
      team.belongsToMany(models.employee, {
        through: models.team_member,
        foreignKey: 'team_id',
        otherKey: 'employee_id',
        as: 'employees',
      });
    }
  }

  team.init(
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

      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      status: {
        type: DataTypes.ENUM('ACTIVE', 'INACTIVE'),
        allowNull: false,
        defaultValue: 'ACTIVE',
      },

      created_by: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      updated_by: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      deleted_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'team',
      tableName: 'teams',

      timestamps: true,

      paranoid: true,
      deletedAt: 'deleted_at',

      createdAt: 'createdAt',
      updatedAt: 'updatedAt',

      indexes: [
        {
          name: 'idx_teams_uuid',
          fields: ['uuid'],
        },
        {
          name: 'idx_teams_name',
          fields: ['name'],
        },
        {
          name: 'idx_teams_status',
          fields: ['status'],
        },
        {
          name: 'idx_teams_created_by',
          fields: ['created_by'],
        },
        {
          name: 'idx_teams_deleted_at',
          fields: ['deleted_at'],
        },
      ],
    }
  );

  return team;
};
