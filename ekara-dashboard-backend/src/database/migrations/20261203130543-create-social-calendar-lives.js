
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('social_calendar_lives', {
      // =========================
      // Primary ID
      // =========================

      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },

      // =========================
      // UUID
      // =========================

      uuid: {
        type: Sequelize.UUID,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
        unique: true,
      },

      // =========================
      // Employee
      // =========================

      employee_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: 'employees',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },

      // =========================
      // Live Date
      // =========================

      post_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },

      // =========================
      // Platform
      // =========================

      platform: {
        type: Sequelize.ENUM(
          'meta',
          'google'
        ),
        allowNull: false,
      },

      // =========================
      // Notes
      // =========================

      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      // =========================
      // Status
      // =========================

      status: {
        type: Sequelize.ENUM(
          'planned',
          'live',
          'completed',
          'cancelled',
          'Overdue'
        ),
        allowNull: false,
        defaultValue: 'planned',
      },

      // =========================
      // Admin / Employee Tracking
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

      // =========================
      // Timestamps
      // =========================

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
      'social_calendar_lives',
      ['uuid'],
      {
        name: 'idx_social_calendar_lives_uuid',
      }
    );

    await queryInterface.addIndex(
      'social_calendar_lives',
      ['employee_id'],
      {
        name: 'idx_social_calendar_lives_employee_id',
      }
    );

    await queryInterface.addIndex(
      'social_calendar_lives',
      ['post_date'],
      {
        name: 'idx_social_calendar_lives_post_date',
      }
    );

    await queryInterface.addIndex(
      'social_calendar_lives',
      ['platform'],
      {
        name: 'idx_social_calendar_lives_platform',
      }
    );

    await queryInterface.addIndex(
      'social_calendar_lives',
      ['status'],
      {
        name: 'idx_social_calendar_lives_status',
      }
    );

    await queryInterface.addIndex(
      'social_calendar_lives',
      ['created_by'],
      {
        name: 'idx_social_calendar_lives_created_by',
      }
    );

    await queryInterface.addIndex(
      'social_calendar_lives',
      ['updated_by'],
      {
        name: 'idx_social_calendar_lives_updated_by',
      }
    );

    await queryInterface.addIndex(
      'social_calendar_lives',
      ['employee_id', 'post_date'],
      {
        name: 'idx_social_calendar_lives_employee_date',
      }
    );

    await queryInterface.addIndex(
      'social_calendar_lives',
      ['status', 'post_date'],
      {
        name: 'idx_social_calendar_lives_status_date',
      }
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('social_calendar_lives');

    // Cleanup ENUM types for PostgreSQL compatibility.
    // MySQL removes ENUM definitions with the table.
    if (queryInterface.sequelize.getDialect() === 'postgres') {
      await queryInterface.sequelize.query(
        'DROP TYPE IF EXISTS "enum_social_calendar_lives_platform";'
      );

      await queryInterface.sequelize.query(
        'DROP TYPE IF EXISTS "enum_social_calendar_lives_status";'
      );
    }
  },
};
