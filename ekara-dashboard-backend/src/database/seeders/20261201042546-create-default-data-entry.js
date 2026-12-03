
"use strict";

require("dotenv").config();

const bcrypt = require("bcryptjs");
const logger = require("../../utils/winston.util");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const dataEntry = {
      first_name: process.env.DEFAULT_DATA_ENTRY_FIRST_NAME,
      last_name: process.env.DEFAULT_DATA_ENTRY_LAST_NAME,
      email: process.env.DEFAULT_DATA_ENTRY_EMAIL,
      password: process.env.DEFAULT_DATA_ENTRY_PASSWORD,
      role: "DATA_ENTRY",
    };

    /* ========================= Validate Environment ========================= */

    if (
      !dataEntry.first_name ||
      !dataEntry.email ||
      !dataEntry.password
    ) {
      throw new Error(
        "DATA_ENTRY environment variables are missing."
      );
    }

    /* ========================= Check Existing User ========================= */

    const [existingUser] =
      await queryInterface.sequelize.query(
        `
          SELECT id
          FROM users
          WHERE email = :email
          LIMIT 1
        `,
        {
          replacements: {
            email: dataEntry.email,
          },
          type: Sequelize.QueryTypes.SELECT,
        }
      );

    if (existingUser) {
      logger.warn(
        `Data entry user already exists: ${dataEntry.email}. Seeder skipped.`
      );

      return;
    }

    /* ========================= Hash Password ========================= */

    const password = await bcrypt.hash(
      dataEntry.password,
      12
    );

    /* ========================= Create Data Entry User ========================= */

    await queryInterface.bulkInsert("users", [
      {
        uuid: Sequelize.literal("(UUID())"),
        first_name: dataEntry.first_name,
        last_name: dataEntry.last_name,
        email: dataEntry.email,
        password,
        role: dataEntry.role,
        status: "ACTIVE",
        is_first_login: true,
        password_changed_at: null,
        last_login: null,
        failed_login_attempts: 0,
        locked_until: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    logger.info(
      `DATA_ENTRY user created successfully: ${dataEntry.email}`
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("users", {
      email: process.env.DEFAULT_DATA_ENTRY_EMAIL,
      role: "DATA_ENTRY",
    });

    logger.info(
      "Default DATA_ENTRY user deleted successfully."
    );
  },
};
