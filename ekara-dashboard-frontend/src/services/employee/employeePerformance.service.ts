
import {
  employeePerformanceApi,
} from "@/src/api/employee/employeePerformance.api";

import {
  EmployeeMonthlyPerformanceQuery,
  EmployeeMonthlyHistoryQuery,
  EmployeePerformanceComparisonQuery,

  EmployeeMonthlyPerformanceData,
  EmployeeMonthlyHistoryData,
  EmployeePerformanceComparisonData,
} from "@/src/types/employee/employeePerformance.types";

/* =========================================================
   GET EMPLOYEE MONTHLY PERFORMANCE
========================================================= */

const getMonthlyPerformance = async (
  query?: EmployeeMonthlyPerformanceQuery
): Promise<EmployeeMonthlyPerformanceData> => {
  const response =
    await employeePerformanceApi.getMonthlyPerformance(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch employee monthly performance."
    );
  }

  return response.data;
};

/* =========================================================
   GET EMPLOYEE MONTHLY PERFORMANCE HISTORY
========================================================= */

const getMonthlyHistory = async (
  query?: EmployeeMonthlyHistoryQuery
): Promise<EmployeeMonthlyHistoryData> => {
  const response =
    await employeePerformanceApi.getMonthlyHistory(query);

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

const getPerformanceComparison = async (
  query?: EmployeePerformanceComparisonQuery
): Promise<EmployeePerformanceComparisonData> => {
  const response =
    await employeePerformanceApi.getPerformanceComparison(query);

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
  getMonthlyPerformance,
  getMonthlyHistory,
  getPerformanceComparison,
};
