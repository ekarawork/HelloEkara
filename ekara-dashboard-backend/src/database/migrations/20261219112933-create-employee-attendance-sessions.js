
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      'employee_attendance_sessions',
      {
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

        attendance_id: {
          type: Sequelize.BIGINT.UNSIGNED,
          allowNull: false,
          references: {
            model: 'employee_attendances',
            key: 'id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },

        check_in_at: {
          type: Sequelize.DATE,
          allowNull: false,
        },

        check_out_at: {
          type: Sequelize.DATE,
          allowNull: true,
        },

        working_seconds: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 0,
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
      }
    );

    // ========================= INDEXES =========================

    await queryInterface.addIndex(
      'employee_attendance_sessions',
      ['uuid'],
      {
        name: 'idx_employee_attendance_sessions_uuid',
        unique: true,
      }
    );

    await queryInterface.addIndex(
      'employee_attendance_sessions',
      ['attendance_id'],
      {
        name: 'idx_employee_attendance_sessions_attendance_id',
      }
    );

    await queryInterface.addIndex(
      'employee_attendance_sessions',
      ['check_in_at'],
      {
        name: 'idx_employee_attendance_sessions_check_in',
      }
    );

    await queryInterface.addIndex(
      'employee_attendance_sessions',
      ['check_out_at'],
      {
        name: 'idx_employee_attendance_sessions_check_out',
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable(
      'employee_attendance_sessions'
    );
  },
};
