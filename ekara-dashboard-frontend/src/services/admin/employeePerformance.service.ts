
import { employeePerformanceApi } from "@/src/api/admin/employeePerformance.api";

import {
  AllEmployeesMonthlyPerformanceQuery,
  AllEmployeesMonthlyPerformanceData,
  EmployeeMonthlyPerformanceQuery,
  EmployeeMonthlyPerformanceData,
  EmployeeMonthlyHistoryQuery,
  EmployeeMonthlyHistoryData,
  EmployeePerformanceComparisonQuery,
  EmployeePerformanceComparisonData,
} from "@/src/types/admin/employeePerformance.types";

/* =========================================================
   GET ALL EMPLOYEES MONTHLY PERFORMANCE
========================================================= */

const getAllEmployeesMonthlyPerformance = async (
  query: AllEmployeesMonthlyPerformanceQuery
): Promise<AllEmployeesMonthlyPerformanceData> => {
  const response =
    await employeePerformanceApi.getAllEmployeesMonthlyPerformance(
      query
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch employees monthly performance."
    );
  }

  return response.data;
};

/* =========================================================
   GET SINGLE EMPLOYEE MONTHLY PERFORMANCE
========================================================= */

const getEmployeeMonthlyPerformance = async (
  employeeId: number,
  query: EmployeeMonthlyPerformanceQuery
): Promise<EmployeeMonthlyPerformanceData> => {
  const response =
    await employeePerformanceApi.getEmployeeMonthlyPerformance(
      employeeId,
      query
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch employee monthly performance."
    );
  }

  return response.data;
};

/* =========================================================
   GET EMPLOYEE MONTHLY HISTORY
========================================================= */

const getEmployeeMonthlyHistory = async (
  employeeId: number,
  query: EmployeeMonthlyHistoryQuery
): Promise<EmployeeMonthlyHistoryData> => {
  const response =
    await employeePerformanceApi.getEmployeeMonthlyHistory(
      employeeId,
      query
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch employee performance history."
    );
  }

  return response.data;
};

/* =========================================================
   GET EMPLOYEE PERFORMANCE COMPARISON
========================================================= */

const getEmployeePerformanceComparison = async (
  employeeId: number,
  query: EmployeePerformanceComparisonQuery
): Promise<EmployeePerformanceComparisonData> => {
  const response =
    await employeePerformanceApi.getEmployeePerformanceComparison(
      employeeId,
      query
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch employee performance comparison."
    );
  }

  return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const employeePerformanceService = {
  getAllEmployeesMonthlyPerformance,
  getEmployeeMonthlyPerformance,
  getEmployeeMonthlyHistory,
  getEmployeePerformanceComparison,
};
