'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('client_shoot_schedules', {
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
      // Team Member Reference
      // =========================

      employee_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: 'employees',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      // =========================
      // Shoot Date
      // =========================

      start_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },

      end_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },

      // =========================
      // Shoot Time
      // =========================

      start_time: {
        type: Sequelize.TIME,
        allowNull: false,
      },

      end_time: {
        type: Sequelize.TIME,
        allowNull: false,
      },

      // =========================
      // Shoot Notes
      // =========================

      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      // =========================
      // Shoot Status
      // =========================

      status: {
        type: Sequelize.ENUM(
          'pending',
          'confirmed',
          'delayed',
          'completed',
          'cancelled'
        ),
        allowNull: false,
        defaultValue: 'pending',
      },

      // =========================
      // Cancellation Details
      // =========================

      cancellation_reason: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      cancelled_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      // =========================
      // Status Tracking
      // =========================

      confirmed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      completed_at: {
        type: Sequelize.DATE,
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
      'client_shoot_schedules',
      ['uuid'],
      {
        name: 'idx_client_shoot_schedules_uuid',
      }
    );

    await queryInterface.addIndex(
      'client_shoot_schedules',
      ['start_date'],
      {
        name: 'idx_client_shoot_schedules_start_date',
      }
    );

    await queryInterface.addIndex(
      'client_shoot_schedules',
      ['end_date'],
      {
        name: 'idx_client_shoot_schedules_end_date',
      }
    );

    await queryInterface.addIndex(
      'client_shoot_schedules',
      ['status'],
      {
        name: 'idx_client_shoot_schedules_status',
      }
    );

    await queryInterface.addIndex(
      'client_shoot_schedules',
      ['created_by'],
      {
        name: 'idx_client_shoot_schedules_created_by',
      }
    );

    await queryInterface.addIndex(
      'client_shoot_schedules',
      ['updated_by'],
      {
        name: 'idx_client_shoot_schedules_updated_by',
      }
    );

    await queryInterface.addIndex(
      'client_shoot_schedules',
      ['client_id', 'start_date'],
      {
        name: 'idx_client_shoot_schedules_client_date',
      }
    );

    await queryInterface.addIndex(
      'client_shoot_schedules',
      ['employee_id', 'start_date'],
      {
        name: 'idx_client_shoot_schedules_employee_date',
      }
    );

    await queryInterface.addIndex(
      'client_shoot_schedules',
      ['status', 'start_date'],
      {
        name: 'idx_client_shoot_schedules_status_date',
      }
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('client_shoot_schedules');
  },
};