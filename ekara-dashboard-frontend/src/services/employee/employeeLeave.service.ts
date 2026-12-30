
import { employeeLeaveApi } from "@/src/api/employee/employeeLeave.api";

import {
  CreateEmployeeLeavePayload,
  EmployeeLeaveDashboardQuery,
  EmployeeLeaveDashboardData,
  EmployeeLeave,
  AdminEmployeeLeaveDashboardQuery,
  ApproveEmployeeLeavePayload,
  RejectEmployeeLeavePayload,
} from "@/src/types/employee/employeeLeave.types";

/* =========================================================
   CREATE EMPLOYEE LEAVE REQUEST
========================================================= */

const createEmployeeLeave = async (
  payload: CreateEmployeeLeavePayload
): Promise<EmployeeLeave> => {
  const response =
    await employeeLeaveApi.createEmployeeLeave(payload);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to submit employee leave request."
    );
  }

  return response.data;
};

/* =========================================================
   GET EMPLOYEE LEAVE DASHBOARD
========================================================= */

const getEmployeeLeaves = async (
  query?: EmployeeLeaveDashboardQuery
): Promise<EmployeeLeaveDashboardData> => {
  const response =
    await employeeLeaveApi.getEmployeeLeaves(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch employee leave dashboard data."
    );
  }

  return {
    rows: response.data.rows,
    pagination: response.data.pagination,
  };
};

/* =========================================================
   GET EMPLOYEE LEAVE DETAILS
========================================================= */


const getEmployeeLeave = async (
  uuid: string
): Promise<EmployeeLeave> => {
  const response =
    await employeeLeaveApi.getEmployeeLeave(uuid);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch employee leave details."
    );
  }

  return response.data;
};


/* =========================================================
   CANCEL EMPLOYEE LEAVE REQUEST
========================================================= */


const cancelEmployeeLeave = async (
  uuid: string
): Promise<EmployeeLeave> => {
  const response =
    await employeeLeaveApi.cancelEmployeeLeave(uuid);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to cancel employee leave request."
    );
  }

  return response.data;
};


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
  createEmployeeLeave,
  getEmployeeLeaves,
  getEmployeeLeave,
  cancelEmployeeLeave,
  getAllEmployeeLeaves,
  getAdminEmployeeLeave,
  approveEmployeeLeave,
  rejectEmployeeLeave,
};
