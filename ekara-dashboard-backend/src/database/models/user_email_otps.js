
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class user_email_otps extends Model {
    static associate(models) {
      user_email_otps.belongsTo(models.user, {
        foreignKey: 'user_id',
        as: 'user',
        onDelete: 'CASCADE',
      });
    }
  }

  user_email_otps.init(
    {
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

      user_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
purpose: {
    type: DataTypes.STRING(30),
    allowNull: false,
    defaultValue: 'FIRST_LOGIN',
},
      otp_hash: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      expires_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },

      verified_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      attempts: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      remember_me: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
      },
      
      challenge_token_hash: {
          type: DataTypes.STRING(64),
          allowNull: false,
      },
      
      resend_count: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      last_sent_at: {
        type: DataTypes.DATE,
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
      modelName: 'user_email_otps',
      tableName: 'user_email_otps',
      timestamps: true,
      indexes: [
        {
          name: 'user_email_otps_user_id_index',
          fields: ['user_id'],
        },
        {
          name: 'user_email_otps_expires_at_index',
          fields: ['expires_at'],
        },
      ],
    }
  );

  return user_email_otps;
};
