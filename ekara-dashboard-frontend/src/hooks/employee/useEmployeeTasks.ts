
"use client";

import {
  useCallback,
  useState,
} from "react";
import { toast } from "sonner";

import { employeeTaskService } from "@/src/services/employee/employeeTask.service";

import {
  CreateEmployeeTaskPayload,
  CompleteEmployeeTaskPayload,
    SubmitEmployeeTaskOverdueReasonPayload,
  EmployeeTask,
  EmployeeTaskListQuery,
  EmployeeTaskListResponseData,
  UpdateEmployeeTaskPayload,
  EmployeeTaskStatusPayload,
  EmployeeTaskStatus,
  MonthlyTaskProgressQuery,
  MonthlyTaskProgressReport,
} from "@/src/types/employee/employeeTask.types";

/* ========================= Hook Return Type ========================= */

interface UseEmployeeTaskReturn {
  /* Task */

  createEmployeeTask: (
    payload: CreateEmployeeTaskPayload
  ) => Promise<EmployeeTask | null>;

  getEmployeeTasks: (
    query?: EmployeeTaskListQuery
  ) => Promise<EmployeeTaskListResponseData | null>;

  getEmployeeTask: (
    uuid: string
  ) => Promise<EmployeeTask | null>;

  updateEmployeeTask: (
    uuid: string,
    payload: UpdateEmployeeTaskPayload
  ) => Promise<EmployeeTask | null>;

  updateEmployeeTaskStatus: (
    uuid: string,
    payload: EmployeeTaskStatusPayload
  ) => Promise<EmployeeTask | null>;

  completeEmployeeTask: (
    uuid: string,
    payload?: CompleteEmployeeTaskPayload
  ) => Promise<EmployeeTask | null>;

    submitEmployeeTaskOverdueReason: (
    uuid: string,
    payload: SubmitEmployeeTaskOverdueReasonPayload
  ) => Promise<EmployeeTask | null>;

  getOverdueEmployeeTasks: () => Promise<EmployeeTask[] | null>;

  refreshEmployeeTasks: () => Promise<unknown | null>;

  deleteEmployeeTask: (
    uuid: string
  ) => Promise<boolean>;

  restoreEmployeeTask: (
    uuid: string
  ) => Promise<boolean>;

  forceDeleteEmployeeTask: (
    uuid: string
  ) => Promise<boolean>;

  getEmployeeTrashTasks: (
    query?: EmployeeTaskListQuery
  ) => Promise<EmployeeTaskListResponseData | null>;

  getMonthlyTaskProgress: (
    query: MonthlyTaskProgressQuery
  ) => Promise<MonthlyTaskProgressReport | null>;

  /* State */

  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}

/* ========================= Error Helper ========================= */

const getErrorMessage = (
  error: unknown,
  fallbackMessage: string
): string => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string;
          };
        };
      }
    ).response;

    if (response?.data?.message) {
      return response.data.message;
    }
  }

  if (
    error instanceof Error &&
    error.message
  ) {
    return error.message;
  }

  return fallbackMessage;
};

/* ========================= Hook ========================= */

const useEmployeeTask = (): UseEmployeeTaskReturn => {
  const [isLoading, setIsLoading] =
    useState<boolean>(false);

  const [error, setError] =
    useState<string | null>(null);

  /* ========================= Create Employee Task ========================= */

  const createEmployeeTask = useCallback(
    async (
      payload: CreateEmployeeTaskPayload
    ): Promise<EmployeeTask | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await employeeTaskService.createEmployeeTask(payload);

        toast.success(
          "Task created successfully",
          {
            description:
              "Your personal task has been created.",
          }
        );

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to create task."
        );

        setError(message);

        toast.error(
          "Task creation failed",
          {
            description: message,
          }
        );

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Get Employee Tasks ========================= */

  const getEmployeeTasks = useCallback(
    async (
      query?: EmployeeTaskListQuery
    ): Promise<EmployeeTaskListResponseData | null> => {
      try {
        setIsLoading(true);
        setError(null);

        return await employeeTaskService.getEmployeeTasks(query);
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch employee tasks."
        );

        setError(message);

        toast.error(
          "Failed to load tasks",
          {
            description: message,
          }
        );

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Get Employee Task Details ========================= */

  const getEmployeeTask = useCallback(
    async (
      uuid: string
    ): Promise<EmployeeTask | null> => {
      try {
        setIsLoading(true);
        setError(null);

        return await employeeTaskService.getEmployeeTask(uuid);
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch task details."
        );

        setError(message);

        toast.error(
          "Failed to load task",
          {
            description: message,
          }
        );

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Update Employee Task ========================= */

  const updateEmployeeTask = useCallback(
    async (
      uuid: string,
      payload: UpdateEmployeeTaskPayload
    ): Promise<EmployeeTask | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await employeeTaskService.updateEmployeeTask(
            uuid,
            payload
          );

        toast.success(
          "Task updated successfully",
          {
            description:
              "Your task details have been updated.",
          }
        );

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to update task."
        );

        setError(message);

        toast.error(
          "Task update failed",
          {
            description: message,
          }
        );

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Update Employee Task Status ========================= */

  const updateEmployeeTaskStatus = useCallback(
    async (
      uuid: string,
      payload: EmployeeTaskStatusPayload
    ): Promise<EmployeeTask | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await employeeTaskService.updateEmployeeTaskStatus(
            uuid,
            payload
          );

        toast.success(
          "Task status updated",
          {
            description:
              "The task status has been updated successfully.",
          }
        );

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to update task status."
        );

        setError(message);

        toast.error(
          "Status update failed",
          {
            description: message,
          }
        );

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Complete Employee Task ========================= */

  const completeEmployeeTask = useCallback(
    async (
      uuid: string,
      payload: CompleteEmployeeTaskPayload = {}
    ): Promise<EmployeeTask | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await employeeTaskService.completeEmployeeTask(
            uuid,
            payload
          );

        toast.success(
          "Task completed",
          {
            description:
              "Your task has been marked as completed.",
          }
        );

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to complete task."
        );

        setError(message);

        toast.error(
          "Task completion failed",
          {
            description: message,
          }
        );

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

    /* ========================= Submit Employee Task Overdue Reason ========================= */

  const submitEmployeeTaskOverdueReason = useCallback(
    async (
      uuid: string,
      payload: SubmitEmployeeTaskOverdueReasonPayload
    ): Promise<EmployeeTask | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await employeeTaskService.submitEmployeeTaskOverdueReason(
            uuid,
            payload
          );

        toast.success(
          "Overdue reason submitted",
          {
            description:
              "Your reason has been submitted successfully and is waiting for admin review.",
          }
        );

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to submit overdue reason."
        );

        setError(message);

        toast.error(
          "Reason submission failed",
          {
            description: message,
          }
        );

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Get Overdue Employee Tasks ========================= */

  const getOverdueEmployeeTasks = useCallback(
    async (): Promise<EmployeeTask[] | null> => {
      try {
        setIsLoading(true);
        setError(null);

        return await employeeTaskService.getOverdueEmployeeTasks();
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch overdue tasks."
        );

        setError(message);

        toast.error(
          "Failed to load overdue tasks",
          {
            description: message,
          }
        );

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Refresh Employee Tasks ========================= */

  const refreshEmployeeTasks = useCallback(
    async (): Promise<unknown | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await employeeTaskService.refreshEmployeeTasks();

        toast.success(
          "Tasks refreshed",
          {
            description:
              "Your task list has been refreshed successfully.",
          }
        );

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to refresh tasks."
        );

        setError(message);

        toast.error(
          "Task refresh failed",
          {
            description: message,
          }
        );

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Delete Employee Task ========================= */

  const deleteEmployeeTask = useCallback(
    async (
      uuid: string
    ): Promise<boolean> => {
      try {
        setIsLoading(true);
        setError(null);

        await employeeTaskService.deleteEmployeeTask(uuid);

        toast.success(
          "Task moved to trash",
          {
            description:
              "The task has been moved to trash successfully.",
          }
        );

        return true;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to delete task."
        );

        setError(message);

        toast.error(
          "Task deletion failed",
          {
            description: message,
          }
        );

        return false;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Restore Employee Task ========================= */

  const restoreEmployeeTask = useCallback(
    async (
      uuid: string
    ): Promise<boolean> => {
      try {
        setIsLoading(true);
        setError(null);

        await employeeTaskService.restoreEmployeeTask(uuid);

        toast.success(
          "Task restored",
          {
            description:
              "The task has been restored successfully.",
          }
        );

        return true;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to restore task."
        );

        setError(message);

        toast.error(
          "Task restoration failed",
          {
            description: message,
          }
        );

        return false;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Force Delete Employee Task ========================= */

  const forceDeleteEmployeeTask = useCallback(
    async (
      uuid: string
    ): Promise<boolean> => {
      try {
        setIsLoading(true);
        setError(null);

        await employeeTaskService.forceDeleteEmployeeTask(uuid);

        toast.success(
          "Task permanently deleted",
          {
            description:
              "The task has been permanently deleted.",
          }
        );

        return true;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to permanently delete task."
        );

        setError(message);

        toast.error(
          "Permanent deletion failed",
          {
            description: message,
          }
        );

        return false;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Get Employee Trash Tasks ========================= */

  const getEmployeeTrashTasks = useCallback(
    async (
      query?: EmployeeTaskListQuery
    ): Promise<EmployeeTaskListResponseData | null> => {
      try {
        setIsLoading(true);
        setError(null);

        return await employeeTaskService.getEmployeeTrashTasks(query);
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch deleted tasks."
        );

        setError(message);

        toast.error(
          "Failed to load trash tasks",
          {
            description: message,
          }
        );

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Get Monthly Task Progress ========================= */

  const getMonthlyTaskProgress = useCallback(
    async (
      query: MonthlyTaskProgressQuery
    ): Promise<MonthlyTaskProgressReport | null> => {
      try {
        setIsLoading(true);
        setError(null);

        return await employeeTaskService.getMonthlyTaskProgress(query);
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch monthly task progress."
        );

        setError(message);

        toast.error(
          "Failed to load monthly progress",
          {
            description: message,
          }
        );

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Clear Error ========================= */

  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  /* ========================= Return ========================= */

  return {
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

    isLoading,
    error,
    clearError,
  };
};

export default useEmployeeTask;

/* ========================= Employee Tasks List Hook ========================= */


/* ========================= Employee Tasks List Hook ========================= */

export const useEmployeeTasks = () => {
  const {
    getEmployeeTasks,
    refreshEmployeeTasks,
    submitEmployeeTaskOverdueReason,
    isLoading,
    error,
    clearError,
  } = useEmployeeTask();

  const [tasks, setTasks] = useState<EmployeeTask[]>([]);

  const [pagination, setPagination] =
    useState<EmployeeTaskListResponseData | null>(null);

  /* ========================= Task Counts ========================= */

  const [taskCounts, setTaskCounts] = useState<
    Record<EmployeeTaskStatus, number>
  >({
    PENDING: 0,
    IN_PROGRESS: 0,
    COMPLETED: 0,
    OVERDUE: 0,
    CANCELLED: 0,
  });

  /* ========================= Fetch Tasks ========================= */

  const fetchTasks = useCallback(
    async (query?: EmployeeTaskListQuery) => {
      const response = await getEmployeeTasks(query);

      if (response) {
        setTasks(response.rows || []);
        setPagination(response);
      } else {
        setTasks([]);
        setPagination(null);
      }

      return response;
    },
    [getEmployeeTasks]
  );

  /* ========================= Fetch All Status Counts ========================= */

  const fetchTaskCounts = useCallback(async () => {
    try {
      const statuses: EmployeeTaskStatus[] = [
        "PENDING",
        "IN_PROGRESS",
        "COMPLETED",
        "OVERDUE",
        "CANCELLED",
      ];

      const responses = await Promise.all(
        statuses.map((status) =>
          employeeTaskService.getEmployeeTasks({
            page: 1,
            limit: 1,
            status,
          })
        )
      );

      const updatedCounts = {} as Record<
        EmployeeTaskStatus,
        number
      >;

      statuses.forEach((status, index) => {
        updatedCounts[status] = responses[index]?.count ?? 0;
      });

      setTaskCounts(updatedCounts);

      return updatedCounts;
    } catch (error) {
      console.error("Employee task counts fetch failed:", error);
      return null;
    }
  }, []);

  /* ========================= Refresh Tasks ========================= */

  const refreshTasks = useCallback(async () => {
    const response = await refreshEmployeeTasks();

    if (response) {
      await Promise.all([
        fetchTasks(),
        fetchTaskCounts(),
      ]);
    }

    return response;
  }, [
    refreshEmployeeTasks,
    fetchTasks,
    fetchTaskCounts,
  ]);

  /* ========================= Return ========================= */

return {
  tasks,
  pagination,
  taskCounts,
  isLoading,
  error,
  fetchTasks,
  fetchTaskCounts,
  refreshTasks,
  submitEmployeeTaskOverdueReason,
  clearError,
};
};

