
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('employee_attendances', {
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

      attendance_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },

      status: {
        type: Sequelize.ENUM(
          'WORKING',
          'COMPLETED'
        ),
        allowNull: false,
        defaultValue: 'WORKING',
      },

      total_working_seconds: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },

      first_check_in_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      last_check_out_at: {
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

    await queryInterface.addIndex(
      'employee_attendances',
      ['uuid'],
      {
        name: 'idx_employee_attendances_uuid',
        unique: true,
      }
    );

    await queryInterface.addIndex(
      'employee_attendances',
      ['employee_id'],
      {
        name: 'idx_employee_attendances_employee_id',
      }
    );

    await queryInterface.addIndex(
      'employee_attendances',
      ['attendance_date'],
      {
        name: 'idx_employee_attendances_date',
      }
    );

    await queryInterface.addIndex(
      'employee_attendances',
      ['status'],
      {
        name: 'idx_employee_attendances_status',
      }
    );

    await queryInterface.addIndex(
      'employee_attendances',
      ['employee_id', 'attendance_date'],
      {
        name: 'idx_employee_attendances_employee_date',
        unique: true,
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('employee_attendances');

    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS `enum_employee_attendances_status`;'
    );
  },
};
