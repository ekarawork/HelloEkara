
import { employeeTaskApi } from "@/src/api/employee/employeeTask.api";

import {
  CreateEmployeeTaskPayload,
  CompleteEmployeeTaskPayload,
    SubmitEmployeeTaskOverdueReasonPayload,
  EmployeeTask,
  EmployeeTaskListQuery,
  EmployeeTaskListResponseData,
  UpdateEmployeeTaskPayload,
  EmployeeTaskStatusPayload,
  MonthlyTaskProgressQuery,
  MonthlyTaskProgressReport,
} from "@/src/types/employee/employeeTask.types";

/* =========================================================
   Employee Personal Task Service
========================================================= */

/* ========================= Create Employee Task ========================= */

const createEmployeeTask = async (
  payload: CreateEmployeeTaskPayload
): Promise<EmployeeTask> => {
  const response =
    await employeeTaskApi.createEmployeeTask(payload);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to create task."
    );
  }

  return response.data;
};

/* ========================= Get Employee Tasks ========================= */

const getEmployeeTasks = async (
  query?: EmployeeTaskListQuery
): Promise<EmployeeTaskListResponseData> => {
  const response =
    await employeeTaskApi.getEmployeeTasks(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch employee tasks."
    );
  }

  return response.data;
};

/* ========================= Get Employee Task Details ========================= */

const getEmployeeTask = async (
  uuid: string
): Promise<EmployeeTask> => {
  const response =
    await employeeTaskApi.getEmployeeTask(uuid);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch task details."
    );
  }

  return response.data;
};

/* ========================= Update Employee Task ========================= */

const updateEmployeeTask = async (
  uuid: string,
  payload: UpdateEmployeeTaskPayload
): Promise<EmployeeTask> => {
  const response =
    await employeeTaskApi.updateEmployeeTask(uuid, payload);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to update task."
    );
  }

  return response.data;
};

/* ========================= Update Employee Task Status ========================= */

const updateEmployeeTaskStatus = async (
  uuid: string,
  payload: EmployeeTaskStatusPayload
): Promise<EmployeeTask> => {
  const response =
    await employeeTaskApi.updateEmployeeTaskStatus(
      uuid,
      payload
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to update task status."
    );
  }

  return response.data;
};

/* ========================= Complete Employee Task ========================= */

const completeEmployeeTask = async (
  uuid: string,
  payload: CompleteEmployeeTaskPayload = {}
): Promise<EmployeeTask> => {
  const response =
    await employeeTaskApi.completeEmployeeTask(
      uuid,
      payload
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to complete task."
    );
  }

  return response.data;
};

/* ========================= Submit Employee Task Overdue Reason ========================= */

const submitEmployeeTaskOverdueReason = async (
  uuid: string,
  payload: SubmitEmployeeTaskOverdueReasonPayload
): Promise<EmployeeTask> => {
  const response =
    await employeeTaskApi.submitEmployeeTaskOverdueReason(
      uuid,
      payload
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to submit overdue reason."
    );
  }

  return response.data;
};

/* ========================= Get Overdue Employee Tasks ========================= */

const getOverdueEmployeeTasks = async () => {
  const response =
    await employeeTaskApi.getOverdueEmployeeTasks();

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch overdue tasks."
    );
  }

  return response.data;
};

/* ========================= Refresh Employee Tasks ========================= */

const refreshEmployeeTasks = async () => {
  const response =
    await employeeTaskApi.refreshEmployeeTasks();

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to refresh employee tasks."
    );
  }

  return response.data;
};

/* ========================= Delete Employee Task ========================= */

const deleteEmployeeTask = async (
  uuid: string
): Promise<boolean> => {
  const response =
    await employeeTaskApi.deleteEmployeeTask(uuid);

  if (!response.success) {
    throw new Error(
      response.message || "Failed to delete task."
    );
  }

  return true;
};

/* ========================= Restore Employee Task ========================= */

const restoreEmployeeTask = async (
  uuid: string
): Promise<boolean> => {
  const response =
    await employeeTaskApi.restoreEmployeeTask(uuid);

  if (!response.success) {
    throw new Error(
      response.message || "Failed to restore task."
    );
  }

  return true;
};

/* ========================= Force Delete Employee Task ========================= */

const forceDeleteEmployeeTask = async (
  uuid: string
): Promise<boolean> => {
  const response =
    await employeeTaskApi.forceDeleteEmployeeTask(uuid);

  if (!response.success) {
    throw new Error(
      response.message || "Failed to permanently delete task."
    );
  }

  return true;
};

/* ========================= Get Employee Trash Tasks ========================= */

const getEmployeeTrashTasks = async (
  query?: EmployeeTaskListQuery
): Promise<EmployeeTaskListResponseData> => {
  const response =
    await employeeTaskApi.getEmployeeTrashTasks(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch deleted tasks."
    );
  }

  return response.data;
};

/* ========================= Get Monthly Task Progress ========================= */

const getMonthlyTaskProgress = async (
  query: MonthlyTaskProgressQuery
): Promise<MonthlyTaskProgressReport> => {
  const response =
    await employeeTaskApi.getMonthlyTaskProgress(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch monthly task progress."
    );
  }

  return response.data;
};

/* =========================================================
   Export
========================================================= */

export const employeeTaskService = {
  createEmployeeTask,
  getEmployeeTasks,
  getEmployeeTask,
  updateEmployeeTask,
  updateEmployeeTaskStatus,
    submitEmployeeTaskOverdueReason,
  completeEmployeeTask,
  getOverdueEmployeeTasks,
  refreshEmployeeTasks,
  deleteEmployeeTask,
  restoreEmployeeTask,
  forceDeleteEmployeeTask,
  getEmployeeTrashTasks,
  getMonthlyTaskProgress,
};

export default employeeTaskService;
