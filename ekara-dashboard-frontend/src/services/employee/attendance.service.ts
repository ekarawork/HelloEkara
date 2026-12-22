
import { employeeAttendanceApi } from "@/src/api/employee/attendance.api";

import type {
  EmployeeAttendance,
  EmployeeAttendanceHistoryQuery,
  EmployeeAttendanceHistoryData,
  TodayEmployeeAttendanceData,
  EmployeeAttendanceExportQuery,
EmployeeAttendanceExportData,
} from "@/src/types/employee/attendance.types";

/* =========================================================
   EMPLOYEE - CHECK IN
========================================================= */

const checkInEmployee = async (): Promise<EmployeeAttendance> => {
  const response =
    await employeeAttendanceApi.checkInEmployee();

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to check in employee."
    );
  }

  return response.data;
};

/* =========================================================
   EMPLOYEE - CHECK OUT
========================================================= */

const checkOutEmployee = async (): Promise<EmployeeAttendance> => {
  const response =
    await employeeAttendanceApi.checkOutEmployee();

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to check out employee."
    );
  }

  return response.data;
};

/* =========================================================
   EMPLOYEE - GET TODAY ATTENDANCE
========================================================= */

const getTodayEmployeeAttendance =
  async (): Promise<TodayEmployeeAttendanceData> => {
    const response =
      await employeeAttendanceApi.getTodayEmployeeAttendance();

    if (!response.success || !response.data) {
      throw new Error(
        response.message ||
          "Failed to fetch today's employee attendance."
      );
    }

    return response.data;
  };

/* =========================================================
   EMPLOYEE - GET ATTENDANCE HISTORY
========================================================= */

const getEmployeeAttendanceHistory = async (
  query?: EmployeeAttendanceHistoryQuery
): Promise<EmployeeAttendanceHistoryData> => {
  const response =
    await employeeAttendanceApi.getEmployeeAttendanceHistory(
      query
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch employee attendance history."
    );
  }

  return response.data;
};

/* =========================================================
   EMPLOYEE - EXPORT ATTENDANCE
========================================================= */

const exportEmployeeAttendance = async (
  query: EmployeeAttendanceExportQuery
): Promise<EmployeeAttendanceExportData> => {
  const response =
    await employeeAttendanceApi.exportEmployeeAttendance(
      query
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to export employee attendance data."
    );
  }

  return response.data;
};
/* =========================================================
   EXPORT
========================================================= */
export const employeeAttendanceService = {
  checkInEmployee,
  checkOutEmployee,
  getTodayEmployeeAttendance,
  getEmployeeAttendanceHistory,
  exportEmployeeAttendance,
};
