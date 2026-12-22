
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('client_social_accounts', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },

      uuid: {
        type: Sequelize.UUID,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
        unique: true,
      },

      // =========================
      // Client Reference
      // =========================

      client_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: 'clients',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },

      // =========================
      // Social Platform
      // =========================

      platform: {
        type: Sequelize.ENUM(
          'instagram',
          'facebook',
          'linkedin',
          'youtube'
        ),
        allowNull: false,
      },

      // =========================
      // Account Details
      // =========================

      platform_user_id: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      username: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      display_name: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      profile_url: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },

      profile_picture_url: {
        type: Sequelize.STRING(1000),
        allowNull: true,
      },

      // =========================
      // API Connection Details
      // Store encrypted tokens only
      // =========================

      access_token_encrypted: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      refresh_token_encrypted: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      token_type: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      token_expires_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      scopes: {
        type: Sequelize.JSON,
        allowNull: true,
      },

      // =========================
      // Connection Status
      // =========================

      status: {
        type: Sequelize.ENUM(
          'pending',
          'connected',
          'expired',
          'disconnected',
          'error'
        ),
        allowNull: false,
        defaultValue: 'pending',
      },

      is_primary: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      connected_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      last_synced_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      connection_error: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      // =========================
      // Additional Platform Data
      // =========================

      metadata: {
        type: Sequelize.JSON,
        allowNull: true,
      },

      // =========================
      // Admin Tracking
      // =========================

      created_by: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },

      updated_by: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },

      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },

      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal(
          'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'
        ),
      },
    });

    // =========================
    // Indexes
    // =========================

    await queryInterface.addIndex(
      'client_social_accounts',
      ['uuid'],
      {
        name: 'idx_client_social_accounts_uuid',
      }
    );

    await queryInterface.addIndex(
      'client_social_accounts',
      ['client_id'],
      {
        name: 'idx_client_social_accounts_client_id',
      }
    );

    await queryInterface.addIndex(
      'client_social_accounts',
      ['platform'],
      {
        name: 'idx_client_social_accounts_platform',
      }
    );

    await queryInterface.addIndex(
      'client_social_accounts',
      ['status'],
      {
        name: 'idx_client_social_accounts_status',
      }
    );

    await queryInterface.addIndex(
      'client_social_accounts',
      ['platform_user_id'],
      {
        name: 'idx_client_social_accounts_platform_user_id',
      }
    );

    await queryInterface.addIndex(
      'client_social_accounts',
      ['client_id', 'platform'],
      {
        name: 'idx_client_social_accounts_client_platform',
      }
    );

    await queryInterface.addIndex(
      'client_social_accounts',
      ['created_by'],
      {
        name: 'idx_client_social_accounts_created_by',
      }
    );

    await queryInterface.addIndex(
      'client_social_accounts',
      ['updated_by'],
      {
        name: 'idx_client_social_accounts_updated_by',
      }
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('client_social_accounts');
  },
};
