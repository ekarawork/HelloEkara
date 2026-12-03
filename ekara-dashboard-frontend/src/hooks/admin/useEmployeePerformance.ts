
"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import { employeePerformanceService } from "@/src/services/admin/employeePerformance.service";

import {
  AllEmployeesMonthlyPerformanceQuery,
  AllEmployeesMonthlyPerformanceData,
  EmployeeMonthlyPerformanceQuery,
  EmployeeMonthlyPerformanceData,
  EmployeeMonthlyHistoryQuery,
  EmployeeMonthlyHistoryData,
  EmployeePerformanceComparisonQuery,
  EmployeePerformanceComparisonData,
} from "@/src/types/admin/employeePerformance.types";

/* =========================================================
   RETURN TYPE
========================================================= */

interface UseEmployeePerformanceReturn {
  getAllEmployeesMonthlyPerformance: (
    query: AllEmployeesMonthlyPerformanceQuery
  ) => Promise<AllEmployeesMonthlyPerformanceData | null>;

  getEmployeeMonthlyPerformance: (
    employeeId: number,
    query: EmployeeMonthlyPerformanceQuery
  ) => Promise<EmployeeMonthlyPerformanceData | null>;

  getEmployeeMonthlyHistory: (
    employeeId: number,
    query: EmployeeMonthlyHistoryQuery
  ) => Promise<EmployeeMonthlyHistoryData | null>;

  getEmployeePerformanceComparison: (
    employeeId: number,
    query: EmployeePerformanceComparisonQuery
  ) => Promise<EmployeePerformanceComparisonData | null>;

  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}

/* =========================================================
   ERROR HELPER
========================================================= */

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

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallbackMessage;
};

/* =========================================================
   HOOK
========================================================= */

const useEmployeePerformance =
  (): UseEmployeePerformanceReturn => {
    const [isLoading, setIsLoading] =
      useState<boolean>(false);

    const [error, setError] =
      useState<string | null>(null);

    /* =====================================================
       GET ALL EMPLOYEES MONTHLY PERFORMANCE
    ===================================================== */

    const getAllEmployeesMonthlyPerformance =
      useCallback(
        async (
          query: AllEmployeesMonthlyPerformanceQuery
        ): Promise<AllEmployeesMonthlyPerformanceData | null> => {
          try {
            setIsLoading(true);
            setError(null);

            const data =
              await employeePerformanceService.getAllEmployeesMonthlyPerformance(
                query
              );

            return data;
          } catch (error: unknown) {
            const message = getErrorMessage(
              error,
              "Unable to fetch employees monthly performance."
            );

            setError(message);

            toast.error(
              "Failed to load employees performance",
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

    /* =====================================================
       GET SINGLE EMPLOYEE MONTHLY PERFORMANCE
    ===================================================== */

    const getEmployeeMonthlyPerformance =
      useCallback(
        async (
          employeeId: number,
          query: EmployeeMonthlyPerformanceQuery
        ): Promise<EmployeeMonthlyPerformanceData | null> => {
          try {
            setIsLoading(true);
            setError(null);

            const data =
              await employeePerformanceService.getEmployeeMonthlyPerformance(
                employeeId,
                query
              );

            return data;
          } catch (error: unknown) {
            const message = getErrorMessage(
              error,
              "Unable to fetch employee monthly performance."
            );

            setError(message);

            toast.error(
              "Failed to load employee performance",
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

    /* =====================================================
       GET EMPLOYEE MONTHLY HISTORY
    ===================================================== */

    const getEmployeeMonthlyHistory =
      useCallback(
        async (
          employeeId: number,
          query: EmployeeMonthlyHistoryQuery
        ): Promise<EmployeeMonthlyHistoryData | null> => {
          try {
            setIsLoading(true);
            setError(null);

            const data =
              await employeePerformanceService.getEmployeeMonthlyHistory(
                employeeId,
                query
              );

            return data;
          } catch (error: unknown) {
            const message = getErrorMessage(
              error,
              "Unable to fetch employee performance history."
            );

            setError(message);

            toast.error(
              "Failed to load employee performance history",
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

    /* =====================================================
       GET EMPLOYEE PERFORMANCE COMPARISON
    ===================================================== */

    const getEmployeePerformanceComparison =
      useCallback(
        async (
          employeeId: number,
          query: EmployeePerformanceComparisonQuery
        ): Promise<EmployeePerformanceComparisonData | null> => {
          try {
            setIsLoading(true);
            setError(null);

            const data =
              await employeePerformanceService.getEmployeePerformanceComparison(
                employeeId,
                query
              );

            return data;
          } catch (error: unknown) {
            const message = getErrorMessage(
              error,
              "Unable to fetch employee performance comparison."
            );

            setError(message);

            toast.error(
              "Failed to load employee performance comparison",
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

    /* =====================================================
       CLEAR ERROR
    ===================================================== */

    const clearError = useCallback((): void => {
      setError(null);
    }, []);

    /* =====================================================
       RETURN
    ===================================================== */

    return {
      getAllEmployeesMonthlyPerformance,
      getEmployeeMonthlyPerformance,
      getEmployeeMonthlyHistory,
      getEmployeePerformanceComparison,

      isLoading,
      error,
      clearError,
    };
  };

export default useEmployeePerformance;
