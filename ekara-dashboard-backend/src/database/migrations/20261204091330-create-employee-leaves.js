
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('employee_leaves', {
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

      leave_type: {
        type: Sequelize.ENUM(
          'CASUAL',
          'SICK',
          'EARNED',
          'UNPAID',
          'EMERGENCY',
          'OTHER'
        ),
        allowNull: false,
      },

      duration_type: {
        type: Sequelize.ENUM(
          'FULL_DAY',
          'HALF_DAY',
          'HOURLY'
        ),
        allowNull: false,
        defaultValue: 'FULL_DAY',
      },

      start_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },

      end_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },

      half_day_session: {
        type: Sequelize.ENUM(
          'FIRST_HALF',
          'SECOND_HALF'
        ),
        allowNull: true,
      },

      start_time: {
        type: Sequelize.TIME,
        allowNull: true,
      },

      end_time: {
        type: Sequelize.TIME,
        allowNull: true,
      },

      hours: {
        type: Sequelize.DECIMAL(4, 2),
        allowNull: true,
      },

      total_days: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 1,
      },

      reason: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      attachment: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },

      status: {
        type: Sequelize.ENUM(
          'PENDING',
          'APPROVED',
          'REJECTED',
          'CANCELLED'
        ),
        allowNull: false,
        defaultValue: 'PENDING',
      },

      admin_remarks: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      approved_by: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },

      approved_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      rejected_by: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },

      rejected_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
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

    // ========================= INDEXES =========================

    await queryInterface.addIndex('employee_leaves', ['uuid'], {
      name: 'idx_employee_leaves_uuid',
    });

    await queryInterface.addIndex('employee_leaves', ['employee_id'], {
      name: 'idx_employee_leaves_employee_id',
    });

    await queryInterface.addIndex('employee_leaves', ['leave_type'], {
      name: 'idx_employee_leaves_leave_type',
    });

    await queryInterface.addIndex('employee_leaves', ['duration_type'], {
      name: 'idx_employee_leaves_duration_type',
    });

    await queryInterface.addIndex('employee_leaves', ['start_date', 'end_date'], {
      name: 'idx_employee_leaves_date_range',
    });

    await queryInterface.addIndex('employee_leaves', ['status'], {
      name: 'idx_employee_leaves_status',
    });

    await queryInterface.addIndex('employee_leaves', ['approved_by'], {
      name: 'idx_employee_leaves_approved_by',
    });

    await queryInterface.addIndex('employee_leaves', ['rejected_by'], {
      name: 'idx_employee_leaves_rejected_by',
    });

    await queryInterface.addIndex('employee_leaves', ['deleted_at'], {
      name: 'idx_employee_leaves_deleted_at',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('employee_leaves');
  },
};
