
import axiosInstance from "@/src/lib/axios";

import {
  EmployeeTaskListQuery,
  GetEmployeeTasksResponse,
  GetEmployeeTaskResponse,
  ReviewEmployeeTaskOverdueReasonPayload,
  ReviewEmployeeTaskOverdueReasonResponse,
} from "@/src/types/admin/employeeTask.types";

/* ========================= Get Employee Tasks ========================= */

const getEmployeeTasks = async (
  query: EmployeeTaskListQuery = {}
): Promise<GetEmployeeTasksResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeTasksResponse>(
      "/admin/employee-task/list",
      {
        params: query,
      }
    );

  return response.data;
};

/* ========================= Get Employee Task Details ========================= */

const getEmployeeTask = async (
  uuid: string
): Promise<GetEmployeeTaskResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeTaskResponse>(
      `/admin/employee-task/list/${uuid}`
    );

  return response.data;
};

/* ========================= Review Employee Task Overdue Reason ========================= */

const reviewEmployeeTaskOverdueReason = async (
  uuid: string,
  payload: ReviewEmployeeTaskOverdueReasonPayload
): Promise<ReviewEmployeeTaskOverdueReasonResponse> => {
  const response =
    await axiosInstance.patch<ReviewEmployeeTaskOverdueReasonResponse>(
      `/admin/employee-task/overdue-reasons/${uuid}/review`,
      payload
    );

  return response.data;
};

/* ========================= Export ========================= */

export const employeeTaskApi = {
  getEmployeeTasks,
  getEmployeeTask,
  reviewEmployeeTaskOverdueReason,
};
