
import axiosInstance from "@/src/lib/axios";

import type {
  CheckInEmployeeResponse,
  CheckOutEmployeeResponse,
  GetTodayEmployeeAttendanceResponse,
  EmployeeAttendanceHistoryQuery,
  GetEmployeeAttendanceHistoryResponse,
  EmployeeAttendanceExportQuery,
GetEmployeeAttendanceExportResponse,
} from "@/src/types/employee/attendance.types";

/* =========================================================
   EMPLOYEE - CHECK IN
========================================================= */

const checkInEmployee = async (): Promise<CheckInEmployeeResponse> => {
  const response =
    await axiosInstance.post<CheckInEmployeeResponse>(
      "/employee/attendance/check-in"
    );

  return response.data;
};

/* =========================================================
   EMPLOYEE - CHECK OUT
========================================================= */

const checkOutEmployee = async (): Promise<CheckOutEmployeeResponse> => {
  const response =
    await axiosInstance.patch<CheckOutEmployeeResponse>(
      "/employee/attendance/check-out"
    );

  return response.data;
};

/* =========================================================
   EMPLOYEE - GET TODAY ATTENDANCE
========================================================= */

const getTodayEmployeeAttendance =
  async (): Promise<GetTodayEmployeeAttendanceResponse> => {
    const response =
      await axiosInstance.get<GetTodayEmployeeAttendanceResponse>(
        "/employee/attendance/today"
      );

    return response.data;
  };

/* =========================================================
   EMPLOYEE - GET ATTENDANCE HISTORY
========================================================= */

const getEmployeeAttendanceHistory = async (
  query: EmployeeAttendanceHistoryQuery
): Promise<GetEmployeeAttendanceHistoryResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeAttendanceHistoryResponse>(
      "/employee/attendance/history",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   EMPLOYEE - EXPORT ATTENDANCE
========================================================= */

const exportEmployeeAttendance = async (
  query: EmployeeAttendanceExportQuery
): Promise<GetEmployeeAttendanceExportResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeAttendanceExportResponse>(
      "/employee/attendance/export",
      {
        params: query,
      }
    );

  return response.data;
};
/* =========================================================
   EXPORT
========================================================= */
export const employeeAttendanceApi = {
  checkInEmployee,
  checkOutEmployee,
  getTodayEmployeeAttendance,
  getEmployeeAttendanceHistory,
  exportEmployeeAttendance,
};