
"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import {
  employeeTaskService,
} from "@/src/services/admin/employeeTask.service";

import {
  EmployeeTask,
  EmployeeTaskListQuery,
  EmployeeTaskListResponseData,
} from "@/src/types/admin/employeeTask.types";

/* ========================= Hook Return Type ========================= */

interface UseEmployeeTasksReturn {
  getEmployeeTasks: (
    query?: EmployeeTaskListQuery
  ) => Promise<EmployeeTaskListResponseData | null>;

  getEmployeeTask: (
    uuid: string
  ) => Promise<EmployeeTask | null>;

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

const useEmployeeTasks = (): UseEmployeeTasksReturn => {
  const [isLoading, setIsLoading] =
    useState<boolean>(false);

  const [error, setError] =
    useState<string | null>(null);

  /* ========================= Get Employee Tasks ========================= */

  const getEmployeeTasks = useCallback(
    async (
      query?: EmployeeTaskListQuery
    ): Promise<EmployeeTaskListResponseData | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await employeeTaskService.getEmployeeTasks(
            query
          );

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch employee tasks."
        );

        setError(message);

        toast.error(
          "Failed to load employee tasks",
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

        const data =
          await employeeTaskService.getEmployeeTask(
            uuid
          );

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch employee task details."
        );

        setError(message);

        toast.error(
          "Failed to load task details",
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
    getEmployeeTasks,
    getEmployeeTask,
    isLoading,
    error,
    clearError,
  };
};

export default useEmployeeTasks;
