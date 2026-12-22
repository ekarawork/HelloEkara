
import axiosInstance from "@/src/lib/axios";

import {
  CreateEmployeeTaskPayload,
  CompleteEmployeeTaskPayload,
    SubmitEmployeeTaskOverdueReasonPayload,
  SubmitEmployeeTaskOverdueReasonResponse,
  EmployeeTaskListQuery,
  EmployeeTaskApiResponse,
  EmployeeTask,
  EmployeeTaskListResponseData,
  UpdateEmployeeTaskPayload,
  EmployeeTaskStatusPayload,
  MonthlyTaskProgressQuery,
  MonthlyTaskProgressReport,
} from "@/src/types/employee/employeeTask.types";

/* =========================================================
   Employee Personal Task API
========================================================= */

const BASE_URL = "/employee/personal-tasks";

/* ========================= Create Employee Task ========================= */

const createEmployeeTask = async (
  payload: CreateEmployeeTaskPayload
): Promise<EmployeeTaskApiResponse<EmployeeTask>> => {
  const response =
    await axiosInstance.post<EmployeeTaskApiResponse<EmployeeTask>>(
      BASE_URL,
      payload
    );

  return response.data;
};

/* ========================= Get Employee Tasks ========================= */

const getEmployeeTasks = async (
  query: EmployeeTaskListQuery = {}
): Promise<EmployeeTaskApiResponse<EmployeeTaskListResponseData>> => {
  const response =
    await axiosInstance.get<
      EmployeeTaskApiResponse<EmployeeTaskListResponseData>
    >(BASE_URL, {
      params: query,
    });

  return response.data;
};

/* ========================= Get Employee Task Details ========================= */

const getEmployeeTask = async (
  uuid: string
): Promise<EmployeeTaskApiResponse<EmployeeTask>> => {
  const response =
    await axiosInstance.get<EmployeeTaskApiResponse<EmployeeTask>>(
      `${BASE_URL}/${uuid}`
    );

  return response.data;
};

/* ========================= Update Employee Task ========================= */

const updateEmployeeTask = async (
  uuid: string,
  payload: UpdateEmployeeTaskPayload
): Promise<EmployeeTaskApiResponse<EmployeeTask>> => {
  const response =
    await axiosInstance.put<EmployeeTaskApiResponse<EmployeeTask>>(
      `${BASE_URL}/${uuid}`,
      payload
    );

  return response.data;
};

/* ========================= Update Employee Task Status ========================= */

const updateEmployeeTaskStatus = async (
  uuid: string,
  payload: EmployeeTaskStatusPayload
): Promise<EmployeeTaskApiResponse<EmployeeTask>> => {
  const response =
    await axiosInstance.patch<EmployeeTaskApiResponse<EmployeeTask>>(
      `${BASE_URL}/${uuid}/status`,
      payload
    );

  return response.data;
};

/* ========================= Complete Employee Task ========================= */

const completeEmployeeTask = async (
  uuid: string,
  payload: CompleteEmployeeTaskPayload = {}
): Promise<EmployeeTaskApiResponse<EmployeeTask>> => {
  const response =
    await axiosInstance.patch<EmployeeTaskApiResponse<EmployeeTask>>(
      `${BASE_URL}/${uuid}/complete`,
      payload
    );

  return response.data;
};

/* ========================= Submit Employee Task Overdue Reason ========================= */

const submitEmployeeTaskOverdueReason = async (
  uuid: string,
  payload: SubmitEmployeeTaskOverdueReasonPayload
): Promise<SubmitEmployeeTaskOverdueReasonResponse> => {
  const response =
    await axiosInstance.post<SubmitEmployeeTaskOverdueReasonResponse>(
      `${BASE_URL}/${uuid}/overdue-reason`,
      payload
    );

  return response.data;
};

/* ========================= Get Overdue Employee Tasks ========================= */

const getOverdueEmployeeTasks = async (): Promise<
  EmployeeTaskApiResponse<EmployeeTask[]>
> => {
  const response =
    await axiosInstance.get<EmployeeTaskApiResponse<EmployeeTask[]>>(
      `${BASE_URL}/overdue`
    );

  return response.data;
};

/* ========================= Refresh Employee Tasks ========================= */

const refreshEmployeeTasks = async (): Promise<
  EmployeeTaskApiResponse<EmployeeTaskListResponseData>
> => {
  const response =
    await axiosInstance.get<
      EmployeeTaskApiResponse<EmployeeTaskListResponseData>
    >(`${BASE_URL}/refresh`);

  return response.data;
};

/* ========================= Delete Employee Task ========================= */

const deleteEmployeeTask = async (
  uuid: string
): Promise<EmployeeTaskApiResponse<null>> => {
  const response =
    await axiosInstance.delete<EmployeeTaskApiResponse<null>>(
      `${BASE_URL}/${uuid}`
    );

  return response.data;
};

/* ========================= Restore Employee Task ========================= */

const restoreEmployeeTask = async (
  uuid: string
): Promise<EmployeeTaskApiResponse<EmployeeTask>> => {
  const response =
    await axiosInstance.patch<EmployeeTaskApiResponse<EmployeeTask>>(
      `${BASE_URL}/${uuid}/restore`
    );

  return response.data;
};

/* ========================= Force Delete Employee Task ========================= */

const forceDeleteEmployeeTask = async (
  uuid: string
): Promise<EmployeeTaskApiResponse<null>> => {
  const response =
    await axiosInstance.delete<EmployeeTaskApiResponse<null>>(
      `${BASE_URL}/${uuid}/force`
    );

  return response.data;
};

/* ========================= Get Employee Trash Tasks ========================= */

const getEmployeeTrashTasks = async (
  query: EmployeeTaskListQuery = {}
): Promise<EmployeeTaskApiResponse<EmployeeTaskListResponseData>> => {
  const response =
    await axiosInstance.get<
      EmployeeTaskApiResponse<EmployeeTaskListResponseData>
    >(`${BASE_URL}/trash`, {
      params: query,
    });

  return response.data;
};

/* ========================= Get Monthly Task Progress ========================= */

const getMonthlyTaskProgress = async (
  query: MonthlyTaskProgressQuery
): Promise<EmployeeTaskApiResponse<MonthlyTaskProgressReport>> => {
  const response =
    await axiosInstance.get<
      EmployeeTaskApiResponse<MonthlyTaskProgressReport>
    >(`${BASE_URL}/monthly-progress`, {
      params: query,
    });

  return response.data;
};

/* ========================= Export ========================= */

export const employeeTaskApi = {
  createEmployeeTask,
  getEmployeeTasks,
  getEmployeeTask,
  updateEmployeeTask,
  updateEmployeeTaskStatus,
  completeEmployeeTask,
    submitEmployeeTaskOverdueReason,
  getOverdueEmployeeTasks,
  refreshEmployeeTasks,
  deleteEmployeeTask,
  restoreEmployeeTask,
  forceDeleteEmployeeTask,
  getEmployeeTrashTasks,
  getMonthlyTaskProgress,
};

export default employeeTaskApi;
