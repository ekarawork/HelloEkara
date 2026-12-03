
import axiosInstance from "@/src/lib/axios";

import {
  EmployeeMonthlyPerformanceQuery,
  EmployeeMonthlyHistoryQuery,
  EmployeePerformanceComparisonQuery,

  GetEmployeeMonthlyPerformanceResponse,
  GetEmployeeMonthlyHistoryResponse,
  GetEmployeePerformanceComparisonResponse,
} from "@/src/types/employee/employeePerformance.types";

/* =========================================================
   GET EMPLOYEE MONTHLY PERFORMANCE
========================================================= */

const getMonthlyPerformance = async (
  query: EmployeeMonthlyPerformanceQuery = {}
): Promise<GetEmployeeMonthlyPerformanceResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeMonthlyPerformanceResponse>(
      "/employee/performance/monthly",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET EMPLOYEE MONTHLY PERFORMANCE HISTORY
========================================================= */

const getMonthlyHistory = async (
  query: EmployeeMonthlyHistoryQuery = {}
): Promise<GetEmployeeMonthlyHistoryResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeMonthlyHistoryResponse>(
      "/employee/performance/history",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET EMPLOYEE PERFORMANCE COMPARISON
========================================================= */

const getPerformanceComparison = async (
  query: EmployeePerformanceComparisonQuery = {}
): Promise<GetEmployeePerformanceComparisonResponse> => {
  const response =
    await axiosInstance.get<GetEmployeePerformanceComparisonResponse>(
      "/employee/performance/comparison",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const employeePerformanceApi = {
  getMonthlyPerformance,
  getMonthlyHistory,
  getPerformanceComparison,
};
