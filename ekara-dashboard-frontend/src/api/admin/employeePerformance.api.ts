
import axiosInstance from "@/src/lib/axios";

import type {
  AllEmployeesMonthlyPerformanceQuery,
  EmployeeMonthlyPerformanceQuery,
  EmployeeMonthlyHistoryQuery,
  EmployeePerformanceComparisonQuery,

  GetAllEmployeesMonthlyPerformanceResponse,
  GetEmployeeMonthlyPerformanceResponse,
  GetEmployeeMonthlyHistoryResponse,
  GetEmployeePerformanceComparisonResponse,
} from "@/src/types/admin/employeePerformance.types";

/* =========================================================
   GET ALL EMPLOYEES MONTHLY PERFORMANCE
========================================================= */

const getAllEmployeesMonthlyPerformance = async (
  query: AllEmployeesMonthlyPerformanceQuery
): Promise<GetAllEmployeesMonthlyPerformanceResponse> => {
  const response =
    await axiosInstance.get<GetAllEmployeesMonthlyPerformanceResponse>(
      "/admin/employee-performance/overview",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET SINGLE EMPLOYEE MONTHLY PERFORMANCE
========================================================= */

const getEmployeeMonthlyPerformance = async (
  employeeId: number,
  query: EmployeeMonthlyPerformanceQuery
): Promise<GetEmployeeMonthlyPerformanceResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeMonthlyPerformanceResponse>(
      `/admin/employee-performance/employees/${employeeId}`,
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET EMPLOYEE MONTHLY HISTORY
========================================================= */

const getEmployeeMonthlyHistory = async (
  employeeId: number,
  query: EmployeeMonthlyHistoryQuery
): Promise<GetEmployeeMonthlyHistoryResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeMonthlyHistoryResponse>(
      `/admin/employee-performance/employees/${employeeId}/history`,
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET EMPLOYEE PERFORMANCE COMPARISON
========================================================= */

const getEmployeePerformanceComparison = async (
  employeeId: number,
  query: EmployeePerformanceComparisonQuery
): Promise<GetEmployeePerformanceComparisonResponse> => {
  const response =
    await axiosInstance.get<GetEmployeePerformanceComparisonResponse>(
      `/admin/employee-performance/employees/${employeeId}/comparison`,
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
  getAllEmployeesMonthlyPerformance,
  getEmployeeMonthlyPerformance,
  getEmployeeMonthlyHistory,
  getEmployeePerformanceComparison,
};
