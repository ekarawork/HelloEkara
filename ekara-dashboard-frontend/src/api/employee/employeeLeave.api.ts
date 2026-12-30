
import axiosInstance from "@/src/lib/axios";

import {
  CreateEmployeeLeavePayload,
  CreateEmployeeLeaveResponse,
  EmployeeLeaveDashboardQuery,
  GetEmployeeLeaveDashboardResponse,
  GetEmployeeLeaveResponse,
  CancelEmployeeLeaveResponse,
  AdminEmployeeLeaveDashboardQuery,
  GetAdminEmployeeLeaveDashboardResponse,
  GetAdminEmployeeLeaveResponse,
  ApproveEmployeeLeavePayload,
  RejectEmployeeLeavePayload,
  ApproveEmployeeLeaveResponse,
  RejectEmployeeLeaveResponse,
} from "@/src/types/employee/employeeLeave.types";

/* =========================================================
   CREATE EMPLOYEE LEAVE REQUEST
========================================================= */

const createEmployeeLeave = async (
  payload: CreateEmployeeLeavePayload
): Promise<CreateEmployeeLeaveResponse> => {
  const formData = new FormData();

  formData.append("leave_type", payload.leave_type);
  formData.append("duration_type", payload.duration_type);
  formData.append("start_date", payload.start_date);
  formData.append("end_date", payload.end_date);
  formData.append("reason", payload.reason);

  if (payload.half_day_session) {
    formData.append("half_day_session", payload.half_day_session);
  }

  if (payload.start_time) {
    formData.append("start_time", payload.start_time);
  }

  if (payload.hours !== undefined) {
    formData.append("hours", String(payload.hours));
  }

  if (payload.attachment) {
    formData.append("attachment", payload.attachment);
  }

  const response =
    await axiosInstance.post<CreateEmployeeLeaveResponse>(
      "/employee/leaves",
      formData
    );

  return response.data;
};

/* =========================================================
   GET EMPLOYEE LEAVE DASHBOARD
========================================================= */

const getEmployeeLeaves = async (
  query: EmployeeLeaveDashboardQuery = {}
): Promise<GetEmployeeLeaveDashboardResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeLeaveDashboardResponse>(
      "/employee/leaves",
      {
        params: {
          ...query,
          page: query.page ?? 1,
          limit: query.limit ?? 10,
        },
      }
    );

  return response.data;
};

/* =========================================================
   GET EMPLOYEE LEAVE DETAILS
========================================================= */

const getEmployeeLeave = async (
  uuid: string
): Promise<GetEmployeeLeaveResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeLeaveResponse>(
      `/employee/leaves/${uuid}`
    );

  return response.data;
};

/* =========================================================
   CANCEL EMPLOYEE LEAVE REQUEST
========================================================= */

const cancelEmployeeLeave = async (
  uuid: string
): Promise<CancelEmployeeLeaveResponse> => {
  const response =
    await axiosInstance.patch<CancelEmployeeLeaveResponse>(
      `/employee/leaves/${uuid}/cancel`
    );

  return response.data;
};

/* =========================================================
   GET ALL EMPLOYEE LEAVES - ADMIN
========================================================= */

const getAllEmployeeLeaves = async (
  query: AdminEmployeeLeaveDashboardQuery = {}
): Promise<GetAdminEmployeeLeaveDashboardResponse> => {
  const response =
    await axiosInstance.get<GetAdminEmployeeLeaveDashboardResponse>(
      "/employee/leaves/admin",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET EMPLOYEE LEAVE DETAILS - ADMIN
========================================================= */

const getAdminEmployeeLeave = async (
  uuid: string
): Promise<GetAdminEmployeeLeaveResponse> => {
  const response =
    await axiosInstance.get<GetAdminEmployeeLeaveResponse>(
      `/employee/leaves/admin/${uuid}`
    );

  return response.data;
};

/* =========================================================
   APPROVE EMPLOYEE LEAVE
========================================================= */

const approveEmployeeLeave = async (
  uuid: string,
  payload: ApproveEmployeeLeavePayload
): Promise<ApproveEmployeeLeaveResponse> => {
  const response =
    await axiosInstance.patch<ApproveEmployeeLeaveResponse>(
      `/employee/leaves/admin/${uuid}/approve`,
      payload
    );

  return response.data;
};

/* =========================================================
   REJECT EMPLOYEE LEAVE
========================================================= */

const rejectEmployeeLeave = async (
  uuid: string,
  payload: RejectEmployeeLeavePayload
): Promise<RejectEmployeeLeaveResponse> => {
  const response =
    await axiosInstance.patch<RejectEmployeeLeaveResponse>(
      `/employee/leaves/admin/${uuid}/reject`,
      payload
    );

  return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const employeeLeaveApi = {
  createEmployeeLeave,
  getEmployeeLeaves,
  getEmployeeLeave,
  cancelEmployeeLeave,
  getAllEmployeeLeaves,
  getAdminEmployeeLeave,
  approveEmployeeLeave,
  rejectEmployeeLeave,
};
