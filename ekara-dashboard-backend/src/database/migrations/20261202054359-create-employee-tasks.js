
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('employee_tasks', {
      // ========================= PRIMARY KEY =========================

      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },

      // ========================= UUID =========================

      uuid: {
        type: Sequelize.UUID,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
        unique: true,
      },

      // ========================= EMPLOYEE =========================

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

      // ========================= BASIC INFORMATION =========================

      title: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      // ========================= CATEGORY =========================

      category: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      // ========================= PRIORITY =========================

      priority: {
        type: Sequelize.ENUM(
          'LOW',
          'MEDIUM',
          'HIGH',
          'URGENT'
        ),
        allowNull: false,
        defaultValue: 'MEDIUM',
      },

      // ========================= STATUS =========================

      status: {
        type: Sequelize.ENUM(
          'PENDING',
          'IN_PROGRESS',
          'COMPLETED',
          'OVERDUE',
          'CANCELLED'
        ),
        allowNull: false,
        defaultValue: 'PENDING',
      },

      // ========================= SCHEDULE =========================

      task_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },

      due_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },

      reminder_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      // ========================= COMPLETION =========================

      completed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      // ========================= NOTES =========================

      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
            // ========================= OVERDUE REVIEW =========================

      overdue_reason: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      overdue_reason_submitted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      overdue_review_status: {
        type: Sequelize.ENUM(
          "PENDING",
          "VALID",
          "INVALID"
        ),
        allowNull: true,
        defaultValue: null,
      },

      overdue_admin_remark: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      overdue_reviewed_by: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
      },

      overdue_reviewed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      // ========================= AUDIT =========================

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

      // ========================= SOFT DELETE =========================

      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      // ========================= TIMESTAMPS =========================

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

    await queryInterface.addIndex('employee_tasks', ['uuid'], {
      name: 'idx_employee_tasks_uuid',
    });

    await queryInterface.addIndex('employee_tasks', ['employee_id'], {
      name: 'idx_employee_tasks_employee_id',
    });

    await queryInterface.addIndex('employee_tasks', ['title'], {
      name: 'idx_employee_tasks_title',
    });

    await queryInterface.addIndex('employee_tasks', ['category'], {
      name: 'idx_employee_tasks_category',
    });

    await queryInterface.addIndex('employee_tasks', ['priority'], {
      name: 'idx_employee_tasks_priority',
    });

    await queryInterface.addIndex('employee_tasks', ['status'], {
      name: 'idx_employee_tasks_status',
    });

    await queryInterface.addIndex('employee_tasks', ['task_date'], {
      name: 'idx_employee_tasks_task_date',
    });

    await queryInterface.addIndex('employee_tasks', ['due_date'], {
      name: 'idx_employee_tasks_due_date',
    });

    await queryInterface.addIndex('employee_tasks', ['completed_at'], {
      name: 'idx_employee_tasks_completed_at',
    });

    await queryInterface.addIndex('employee_tasks', ['created_by'], {
      name: 'idx_employee_tasks_created_by',
    });

    await queryInterface.addIndex('employee_tasks', ['updated_by'], {
      name: 'idx_employee_tasks_updated_by',
    });

    await queryInterface.addIndex('employee_tasks', ['deleted_at'], {
      name: 'idx_employee_tasks_deleted_at',
    });

    await queryInterface.addIndex(
      'employee_tasks',
      ['employee_id', 'status'],
      {
        name: 'idx_employee_tasks_employee_status',
      }
    );

    await queryInterface.addIndex(
      'employee_tasks',
      ['employee_id', 'task_date'],
      {
        name: 'idx_employee_tasks_employee_task_date',
      }
    );

    await queryInterface.addIndex(
      'employee_tasks',
      ['employee_id', 'due_date'],
      {
        name: 'idx_employee_tasks_employee_due_date',
      }
    );

    await queryInterface.addIndex(
      'employee_tasks',
      ['employee_id', 'completed_at'],
      {
        name: 'idx_employee_tasks_employee_completed_at',
      }
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('employee_tasks');
  },
};
