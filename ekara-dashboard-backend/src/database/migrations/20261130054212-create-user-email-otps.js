
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('user_email_otps', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },

      uuid: {
        type: Sequelize.UUID,
        allowNull: false,
        unique: true,
        defaultValue: Sequelize.UUIDV4,
      },

      user_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
purpose: {
    type: Sequelize.STRING(30),
    allowNull: false,
    defaultValue: 'FIRST_LOGIN',
},
      otp_hash: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      expires_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      verified_at: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: null,
      },

      attempts: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      remember_me: {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: false,
      },

      challenge_token_hash: {
        type: Sequelize.STRING(64),
        allowNull: false,
      },

      resend_count: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      last_sent_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal(
          'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'
        ),
      },
    });

    await queryInterface.addIndex(
      'user_email_otps',
      ['user_id'],
      { name: 'user_email_otps_user_id_index' }
    );

    await queryInterface.addIndex(
      'user_email_otps',
      ['expires_at'],
      { name: 'user_email_otps_expires_at_index' }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('user_email_otps');
  },
};
