
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('team_members', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },

      team_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: 'teams',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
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

      added_by: {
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

    // Prevent duplicate employee entries in the same team.
    await queryInterface.addConstraint('team_members', {
      fields: ['team_id', 'employee_id'],
      type: 'unique',
      name: 'uq_team_members_team_employee',
    });

    await queryInterface.addIndex('team_members', ['team_id'], {
      name: 'idx_team_members_team_id',
    });

    await queryInterface.addIndex('team_members', ['employee_id'], {
      name: 'idx_team_members_employee_id',
    });

    await queryInterface.addIndex('team_members', ['added_by'], {
      name: 'idx_team_members_added_by',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('team_members');
  },
};
