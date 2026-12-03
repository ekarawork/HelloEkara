
"use strict";

const Joi = require("joi");

/* =========================================================
   Employee Dashboard Query Validation
========================================================= */

const employeeDashboardQuerySchema = Joi.object({
    recent_limit: Joi.number()
        .integer()
        .min(1)
        .max(20)
        .default(5),

    upcoming_limit: Joi.number()
        .integer()
        .min(1)
        .max(20)
        .default(5),

    overdue_limit: Joi.number()
        .integer()
        .min(1)
        .max(20)
        .default(5),
});

/* =========================================================
   Common Performance Query Fields
========================================================= */

const performanceMonthYearFields = {
    month: Joi.number()
        .integer()
        .min(1)
        .max(12),

    year: Joi.number()
        .integer()
        .min(2000)
        .max(2100),
};

/* =========================================================
   Employee Monthly Performance Validation

   GET /api/v1/employee/performance/monthly
========================================================= */

const employeeMonthlyPerformanceSchema = Joi.object({
    ...performanceMonthYearFields,
});

/* =========================================================
   Employee Monthly History Validation

   GET /api/v1/employee/performance/history
========================================================= */

const employeeMonthlyHistorySchema = Joi.object({
    year: performanceMonthYearFields.year,
});

/* =========================================================
   Employee Performance Comparison Validation

   GET /api/v1/employee/performance/comparison
========================================================= */

const employeePerformanceComparisonSchema = Joi.object({
    ...performanceMonthYearFields,
});

/* =========================================================
   Export
========================================================= */

module.exports = {
    employeeDashboardQuerySchema,

    employeeMonthlyPerformanceSchema,
    employeeMonthlyHistorySchema,
    employeePerformanceComparisonSchema,
};
