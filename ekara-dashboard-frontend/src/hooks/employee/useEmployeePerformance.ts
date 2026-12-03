
"use client";

import {
  useCallback,
  useState,
} from "react";

import { toast } from "sonner";

import {
  employeePerformanceService,
} from "@/src/services/employee/employeePerformance.service";

import {
  EmployeeMonthlyPerformanceQuery,
  EmployeeMonthlyHistoryQuery,
  EmployeePerformanceComparisonQuery,

  EmployeeMonthlyPerformanceData,
  EmployeeMonthlyHistoryData,
  EmployeePerformanceComparisonData,
} from "@/src/types/employee/employeePerformance.types";

/* =========================================================
   RETURN TYPE
========================================================= */

interface UseEmployeePerformanceReturn {
  getMonthlyPerformance: (
    query?: EmployeeMonthlyPerformanceQuery
  ) => Promise<EmployeeMonthlyPerformanceData | null>;

  getMonthlyHistory: (
    query?: EmployeeMonthlyHistoryQuery
  ) => Promise<EmployeeMonthlyHistoryData | null>;

  getPerformanceComparison: (
    query?: EmployeePerformanceComparisonQuery
  ) => Promise<EmployeePerformanceComparisonData | null>;

  isMonthlyLoading: boolean;
  isHistoryLoading: boolean;
  isComparisonLoading: boolean;

  monthlyError: string | null;
  historyError: string | null;
  comparisonError: string | null;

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

  if (
    error instanceof Error &&
    error.message
  ) {
    return error.message;
  }

  return fallbackMessage;
};

/* =========================================================
   HOOK
========================================================= */

const useEmployeePerformance =
  (): UseEmployeePerformanceReturn => {

    /* =====================================================
       LOADING STATES
    ===================================================== */

    const [isMonthlyLoading, setIsMonthlyLoading] =
      useState<boolean>(false);

    const [isHistoryLoading, setIsHistoryLoading] =
      useState<boolean>(false);

    const [isComparisonLoading, setIsComparisonLoading] =
      useState<boolean>(false);

    /* =====================================================
       ERROR STATES
    ===================================================== */

    const [monthlyError, setMonthlyError] =
      useState<string | null>(null);

    const [historyError, setHistoryError] =
      useState<string | null>(null);

    const [comparisonError, setComparisonError] =
      useState<string | null>(null);

    /* =====================================================
       GET MONTHLY PERFORMANCE
    ===================================================== */

    const getMonthlyPerformance =
      useCallback(
        async (
          query?: EmployeeMonthlyPerformanceQuery
        ): Promise<EmployeeMonthlyPerformanceData | null> => {
          try {
            setIsMonthlyLoading(true);
            setMonthlyError(null);

            const data =
              await employeePerformanceService.getMonthlyPerformance(
                query
              );

            return data;
          } catch (error: unknown) {
            const message = getErrorMessage(
              error,
              "Unable to fetch employee monthly performance."
            );

            setMonthlyError(message);

            toast.error(
              "Failed to load monthly performance",
              {
                description: message,
              }
            );

            return null;
          } finally {
            setIsMonthlyLoading(false);
          }
        },
        []
      );

    /* =====================================================
       GET MONTHLY PERFORMANCE HISTORY
    ===================================================== */

    const getMonthlyHistory =
      useCallback(
        async (
          query?: EmployeeMonthlyHistoryQuery
        ): Promise<EmployeeMonthlyHistoryData | null> => {
          try {
            setIsHistoryLoading(true);
            setHistoryError(null);

            const data =
              await employeePerformanceService.getMonthlyHistory(
                query
              );

            return data;
          } catch (error: unknown) {
            const message = getErrorMessage(
              error,
              "Unable to fetch employee performance history."
            );

            setHistoryError(message);

            toast.error(
              "Failed to load performance history",
              {
                description: message,
              }
            );

            return null;
          } finally {
            setIsHistoryLoading(false);
          }
        },
        []
      );

    /* =====================================================
       GET PERFORMANCE COMPARISON
    ===================================================== */

    const getPerformanceComparison =
      useCallback(
        async (
          query?: EmployeePerformanceComparisonQuery
        ): Promise<EmployeePerformanceComparisonData | null> => {
          try {
            setIsComparisonLoading(true);
            setComparisonError(null);

            const data =
              await employeePerformanceService.getPerformanceComparison(
                query
              );

            return data;
          } catch (error: unknown) {
            const message = getErrorMessage(
              error,
              "Unable to fetch employee performance comparison."
            );

            setComparisonError(message);

            toast.error(
              "Failed to load performance comparison",
              {
                description: message,
              }
            );

            return null;
          } finally {
            setIsComparisonLoading(false);
          }
        },
        []
      );

    /* =====================================================
       CLEAR ERRORS
    ===================================================== */

    const clearError = useCallback((): void => {
      setMonthlyError(null);
      setHistoryError(null);
      setComparisonError(null);
    }, []);

    /* =====================================================
       RETURN
    ===================================================== */

    return {
      getMonthlyPerformance,
      getMonthlyHistory,
      getPerformanceComparison,

      isMonthlyLoading,
      isHistoryLoading,
      isComparisonLoading,

      monthlyError,
      historyError,
      comparisonError,

      clearError,
    };
  };

export default useEmployeePerformance;
