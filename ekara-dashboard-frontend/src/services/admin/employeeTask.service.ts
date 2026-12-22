
import { employeeTaskApi } from "@/src/api/admin/employeeTask.api";

import {
  EmployeeTask,
  EmployeeTaskListQuery,
  EmployeeTaskListResponseData,
  ReviewEmployeeTaskOverdueReasonPayload,
} from "@/src/types/admin/employeeTask.types";

/* ========================= Get Employee Tasks ========================= */

const getEmployeeTasks = async (
  query?: EmployeeTaskListQuery
): Promise<EmployeeTaskListResponseData> => {
  const response =
    await employeeTaskApi.getEmployeeTasks(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch employee tasks."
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
      response.message ||
        "Failed to fetch employee task details."
    );
  }

  return response.data;
};

/* ========================= Review Employee Task Overdue Reason ========================= */

const reviewEmployeeTaskOverdueReason = async (
  uuid: string,
  payload: ReviewEmployeeTaskOverdueReasonPayload
): Promise<EmployeeTask> => {
  const response =
    await employeeTaskApi.reviewEmployeeTaskOverdueReason(
      uuid,
      payload
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to review employee task overdue reason."
    );
  }

  return response.data;
};

/* ========================= Export ========================= */

export const employeeTaskService = {
  getEmployeeTasks,
  getEmployeeTask,
  reviewEmployeeTaskOverdueReason,
};
