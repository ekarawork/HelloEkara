
import type { ApiResponse } from "@/src/types/admin/dashboard.types";

/* =========================================================
   EMPLOYEE PERFORMANCE SUMMARY
========================================================= */

export interface EmployeePerformanceSummary {
  assigned: number;
  eligibleTasks: number;

  completed: number;
  onTime: number;
  lateCompleted: number;

  pending: number;
  overdue: number;

  cancelled: number;
  completionTimingUnknown: number;
}

/* =========================================================
   EMPLOYEE PERFORMANCE RATES
========================================================= */

export interface EmployeePerformanceRates {
  completionRate: number;
  onTimeRate: number;
  lateRate: number;
  overdueRate: number;
}

/* =========================================================
   EMPLOYEE MONTHLY PERFORMANCE
========================================================= */

export interface EmployeeMonthlyPerformance {
  employeeId: number;

  employeeName: string | null;
  employeeEmail: string | null;
  employeeCode: string | null;
  profileImage: string | null;

  summary: EmployeePerformanceSummary;
  rates: EmployeePerformanceRates;
}

/* =========================================================
   ALL EMPLOYEES MONTHLY PERFORMANCE
========================================================= */

export interface AllEmployeesMonthlyPerformanceData {
  month: number;
  year: number;

  totalEmployees: number;

  summary: EmployeePerformanceSummary;
  rates: EmployeePerformanceRates;

  employees: EmployeeMonthlyPerformance[];
}

/* =========================================================
   SINGLE EMPLOYEE MONTHLY PERFORMANCE DATA
========================================================= */

export interface EmployeeMonthlyPerformanceData {
  employeeId: number;
  month: number;
  year: number;

  summary: EmployeePerformanceSummary;
  rates: EmployeePerformanceRates;
}

/* =========================================================
   EMPLOYEE MONTHLY HISTORY ITEM
========================================================= */

export interface EmployeeMonthlyHistoryItem {
  month: number;
  year: number;

  summary: EmployeePerformanceSummary;
  rates: EmployeePerformanceRates;
}

/* =========================================================
   EMPLOYEE MONTHLY HISTORY DATA
========================================================= */

export interface EmployeeMonthlyHistoryData {
  employeeId: number;
  year: number;

  history: EmployeeMonthlyHistoryItem[];
}

/* =========================================================
   EMPLOYEE PERFORMANCE COMPARISON MONTH
========================================================= */

export interface EmployeePerformanceComparisonMonth {
  month: number;
  year: number;

  summary: EmployeePerformanceSummary;
  rates: EmployeePerformanceRates;
}

/* =========================================================
   EMPLOYEE PERFORMANCE COMPARISON CHANGES
========================================================= */

export interface EmployeePerformanceComparisonChanges {
  completionRateChange: number;
  onTimeRateChange: number;
  overdueChange: number;
}

/* =========================================================
   EMPLOYEE PERFORMANCE TREND
========================================================= */

export type EmployeePerformanceTrend =
  | "IMPROVING"
  | "DECLINING"
  | "STABLE";

/* =========================================================
   EMPLOYEE PERFORMANCE COMPARISON DATA
========================================================= */

export interface EmployeePerformanceComparisonData {
  employeeId: number;

  currentMonth: EmployeePerformanceComparisonMonth;
  previousMonth: EmployeePerformanceComparisonMonth;

  changes: EmployeePerformanceComparisonChanges;

  trend: EmployeePerformanceTrend;
}

/* =========================================================
   QUERY TYPES
========================================================= */

/* Monthly performance query */

export interface EmployeeMonthlyPerformanceQuery {
  month: number;
  year: number;
}

/* All employees monthly performance query */

export interface AllEmployeesMonthlyPerformanceQuery {
  month: number;
  year: number;
}

/* Employee monthly history query */

export interface EmployeeMonthlyHistoryQuery {
  year: number;
}

/* Employee performance comparison query */

export interface EmployeePerformanceComparisonQuery {
  month: number;
  year: number;
}

/* =========================================================
   API RESPONSE TYPES
========================================================= */

export type GetAllEmployeesMonthlyPerformanceResponse =
  ApiResponse<AllEmployeesMonthlyPerformanceData>;

export type GetEmployeeMonthlyPerformanceResponse =
  ApiResponse<EmployeeMonthlyPerformanceData>;

export type GetEmployeeMonthlyHistoryResponse =
  ApiResponse<EmployeeMonthlyHistoryData>;

export type GetEmployeePerformanceComparisonResponse =
  ApiResponse<EmployeePerformanceComparisonData>;
