
import { employeeLeaveApi } from "@/src/api/admin/employeeLeave.api";

import {
  AdminEmployeeLeaveDashboardQuery,
  AdminEmployeeLeaveStats,
  EmployeeLeave,
  EmployeeLeaveDashboardData,
  ApproveEmployeeLeavePayload,
  RejectEmployeeLeavePayload,
} from "@/src/types/admin/employeeLeave.types";

/* =========================================================
   GET ALL EMPLOYEE LEAVES - ADMIN
========================================================= */

const getAllEmployeeLeaves = async (
  query?: AdminEmployeeLeaveDashboardQuery
): Promise<EmployeeLeaveDashboardData> => {
  const response =
    await employeeLeaveApi.getAllEmployeeLeaves(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch employee leave requests."
    );
  }

  return response.data;
};

/* =========================================================
   GET EMPLOYEE LEAVE STATISTICS - ADMIN
========================================================= */

const getEmployeeLeaveStats = async (
): Promise<AdminEmployeeLeaveStats> => {
  const response =
    await employeeLeaveApi.getEmployeeLeaveStats();

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch employee leave statistics."
    );
  }

  return response.data;
};

/* =========================================================
   GET EMPLOYEE LEAVE DETAILS - ADMIN
========================================================= */

const getAdminEmployeeLeave = async (
  uuid: string
): Promise<EmployeeLeave> => {
  const response =
    await employeeLeaveApi.getAdminEmployeeLeave(uuid);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch admin employee leave details."
    );
  }

  return response.data;
};

/* =========================================================
   APPROVE EMPLOYEE LEAVE
========================================================= */

const approveEmployeeLeave = async (
  uuid: string,
  payload: ApproveEmployeeLeavePayload
): Promise<EmployeeLeave> => {
  const response =
    await employeeLeaveApi.approveEmployeeLeave(
      uuid,
      payload
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to approve employee leave request."
    );
  }

  return response.data;
};

/* =========================================================
   REJECT EMPLOYEE LEAVE
========================================================= */

const rejectEmployeeLeave = async (
  uuid: string,
  payload: RejectEmployeeLeavePayload
): Promise<EmployeeLeave> => {
  const response =
    await employeeLeaveApi.rejectEmployeeLeave(
      uuid,
      payload
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to reject employee leave request."
    );
  }

  return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const employeeLeaveService = {
  getAllEmployeeLeaves,
  getEmployeeLeaveStats,
  getAdminEmployeeLeave,
  approveEmployeeLeave,
  rejectEmployeeLeave,
};
