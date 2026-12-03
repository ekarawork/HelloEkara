
"use strict";

const Joi = require("joi");


/* =========================================================
   COMMON VALIDATION SCHEMAS
========================================================= */

const monthSchema = Joi.number()
    .integer()
    .min(1)
    .max(12);

const yearSchema = Joi.number()
    .integer()
    .min(2000)
    .max(2100);

const employeeIdSchema = Joi.number()
    .integer()
    .positive()
    .required();


/* =========================================================
   GET DASHBOARD
========================================================= */

const getDashboardSchema = Joi.object({

    days: Joi.number()
        .integer()
        .min(1)
        .max(365)
        .default(7),

});


/* =========================================================
   GET ALL EMPLOYEES MONTHLY PERFORMANCE
========================================================= */

/**
 * Query:
 * month
 * year
 *
 * Example:
 * ?month=12&year=2026
 */

const getAllEmployeesMonthlyPerformanceSchema =
    Joi.object({

        month: monthSchema.required(),

        year: yearSchema.required(),

    });


/* =========================================================
   GET SINGLE EMPLOYEE MONTHLY PERFORMANCE
========================================================= */

/**
 * Params:
 * employeeId
 *
 * Query:
 * month
 * year
 */

const getEmployeeMonthlyPerformanceSchema =
    Joi.object({

        employeeId: employeeIdSchema,

        month: monthSchema.required(),

        year: yearSchema.required(),

    });


/* =========================================================
   GET EMPLOYEE MONTHLY HISTORY
========================================================= */

/**
 * Params:
 * employeeId
 *
 * Query:
 * year
 */

const getEmployeeMonthlyHistorySchema =
    Joi.object({

        employeeId: employeeIdSchema,

        year: yearSchema.required(),

    });


/* =========================================================
   GET EMPLOYEE PERFORMANCE COMPARISON
========================================================= */

/**
 * Params:
 * employeeId
 *
 * Query:
 * month
 * year
 */

const getEmployeePerformanceComparisonSchema =
    Joi.object({

        employeeId: employeeIdSchema,

        month: monthSchema.required(),

        year: yearSchema.required(),

    });


/* =========================================================
   EXPORTS
========================================================= */

module.exports = {

    // Dashboard
    getDashboardSchema,

    // Employee Performance
    getAllEmployeesMonthlyPerformanceSchema,

    getEmployeeMonthlyPerformanceSchema,

    getEmployeeMonthlyHistorySchema,

    getEmployeePerformanceComparisonSchema,

};
