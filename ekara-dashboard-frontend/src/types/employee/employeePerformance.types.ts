
/* =========================================================
   Employee Task Priority
========================================================= */

export type EmployeeTaskPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "URGENT";

/* =========================================================
   Employee Task Status
========================================================= */

export type EmployeeTaskStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "OVERDUE"
  | "CANCELLED";

/* =========================================================
   Employee Performance Task
========================================================= */

export interface EmployeePerformanceTask {
  id: number;
  uuid: string;
  employeeId: number;

  title: string;
  description: string | null;
  category: string | null;

  priority: EmployeeTaskPriority;
  status: EmployeeTaskStatus;

  taskDate: string | null;
  dueDate: string | null;

  reminderAt: string | null;
  completedAt: string | null;

  notes: string | null;

  createdAt: string;
  updatedAt: string;
}

/* =========================================================
   Employee Performance Summary
========================================================= */

export interface EmployeePerformanceSummary {
  totalAssigned: number;

  completed: number;
  pending: number;
  overdue: number;
  cancelled: number;

  onTime: number;
  lateCompleted: number;
  completionTimingUnknown: number;

  completionRate: number;
  onTimeRate: number;
  overdueRate: number;
}

/* =========================================================
   Employee Monthly Performance Meta
========================================================= */

export interface EmployeeMonthlyPerformanceMeta {
  timezone: string;
  startDate: string;
  endDate: string;
}

/* =========================================================
   Employee Monthly Performance Data
========================================================= */

export interface EmployeeMonthlyPerformanceData {
  employeeId: number;
  month: number;
  year: number;

  summary: EmployeePerformanceSummary;

  tasks: EmployeePerformanceTask[];

  meta: EmployeeMonthlyPerformanceMeta;
}

/* =========================================================
   Employee Monthly History Item
========================================================= */

export interface EmployeeMonthlyHistoryItem {
  month: number;
  year: number;

  summary: EmployeePerformanceSummary;
}

/* =========================================================
   Employee Monthly History Data
========================================================= */

export interface EmployeeMonthlyHistoryData {
  employeeId: number;
  year: number;

  history: EmployeeMonthlyHistoryItem[];

  meta: EmployeeMonthlyPerformanceMeta;
}

/* =========================================================
   Employee Performance Comparison Month
========================================================= */

export interface EmployeePerformanceComparisonMonth {
  month: number;
  year: number;

  summary: EmployeePerformanceSummary;
}

/* =========================================================
   Employee Performance Changes
========================================================= */

export interface EmployeePerformanceChanges {
  totalAssigned: number;
  completed: number;
  pending: number;
  overdue: number;
  cancelled: number;

  onTime: number;
  lateCompleted: number;

  completionRate: number;
  onTimeRate: number;
  overdueRate: number;
}

/* =========================================================
   Employee Performance Trend
========================================================= */

export type EmployeePerformanceTrend =
  | "IMPROVING"
  | "DECLINING"
  | "STABLE"
  | "NO_DATA";

/* =========================================================
   Employee Performance Comparison Data
========================================================= */

export interface EmployeePerformanceComparisonData {
  employeeId: number;

  currentMonth: EmployeePerformanceComparisonMonth;
  previousMonth: EmployeePerformanceComparisonMonth;

  changes: EmployeePerformanceChanges;

  trend: EmployeePerformanceTrend;

  meta: {
    timezone: string;
  };
}

/* =========================================================
   Employee Monthly Performance Query
========================================================= */

export interface EmployeeMonthlyPerformanceQuery {
  month?: number;
  year?: number;
}

/* =========================================================
   Employee Monthly History Query
========================================================= */

export interface EmployeeMonthlyHistoryQuery {
  year?: number;
}

/* =========================================================
   Employee Performance Comparison Query
========================================================= */

export interface EmployeePerformanceComparisonQuery {
  month?: number;
  year?: number;
}

/* =========================================================
   Generic API Response
========================================================= */

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T | null;
  errors: unknown;
  timestamp: string;
}

/* =========================================================
   API Response Types
========================================================= */

export type GetEmployeeMonthlyPerformanceResponse =
  ApiResponse<EmployeeMonthlyPerformanceData>;

export type GetEmployeeMonthlyHistoryResponse =
  ApiResponse<EmployeeMonthlyHistoryData>;

export type GetEmployeePerformanceComparisonResponse =
  ApiResponse<EmployeePerformanceComparisonData>;
