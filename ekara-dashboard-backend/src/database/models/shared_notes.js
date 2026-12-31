
'use strict';

const {
  Model
} = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class shared_note extends Model {

    static associate(models) {

      // ========================= Created By User =========================

      shared_note.belongsTo(models.user, {
        foreignKey: 'created_by',
        as: 'creator',
      });

    }
  }

  shared_note.init({

    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    uuid: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      defaultValue: DataTypes.UUIDV4,
    },

    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    priority: {
      type: DataTypes.ENUM(
        'HIGH',
        'MEDIUM',
        'LOW'
      ),
      allowNull: false,
      defaultValue: 'MEDIUM',
    },

    created_by: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },

    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },

    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },

  },
  {
    sequelize,
    modelName: 'shared_note',
    tableName: 'shared_notes',
    timestamps: true,

    indexes: [
      {
        name: 'shared_notes_priority_index',
        fields: ['priority'],
      },
      {
        name: 'shared_notes_created_by_index',
        fields: ['created_by'],
      },
      {
        name: 'shared_notes_created_at_index',
        fields: ['createdAt'],
      },
    ],
  });

  return shared_note;
};
