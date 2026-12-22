
import axiosInstance from "@/src/lib/axios";

import {
  AdminEmployeeLeaveDashboardQuery,
  GetAdminEmployeeLeaveDashboardResponse,
  GetAdminEmployeeLeaveStatsResponse,
  GetAdminEmployeeLeaveResponse,
  ApproveEmployeeLeavePayload,
  RejectEmployeeLeavePayload,
  ApproveEmployeeLeaveResponse,
  RejectEmployeeLeaveResponse,
} from "@/src/types/admin/employeeLeave.types";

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
   GET EMPLOYEE LEAVE STATISTICS - ADMIN
========================================================= */

const getEmployeeLeaveStats = async (
): Promise<GetAdminEmployeeLeaveStatsResponse> => {
  const response =
    await axiosInstance.get<GetAdminEmployeeLeaveStatsResponse>(
      "/employee/leaves/admin/stats"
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
  getAllEmployeeLeaves,
  getEmployeeLeaveStats,
  getAdminEmployeeLeave,
  approveEmployeeLeave,
  rejectEmployeeLeave,
};
