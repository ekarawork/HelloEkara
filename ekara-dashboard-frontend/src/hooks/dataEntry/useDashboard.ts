
"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import {
  dataEntryDashboardService,
} from "@/src/services/dataEntry/dashboard.service";

import {
  DataEntryDashboardData,
} from "@/src/types/dataEntry/dashboard.types";

/* =========================
   Hook Return Interface
========================= */

interface UseDataEntryDashboardReturn {
  dashboard: DataEntryDashboardData | null;

  getDashboard: () => Promise<DataEntryDashboardData | null>;

  isLoading: boolean;
  error: string | null;

  clearError: () => void;
}

/* =========================
   Error Message Handler
========================= */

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

/* =========================
   Data Entry Dashboard Hook
========================= */

const useDataEntryDashboard =
  (): UseDataEntryDashboardReturn => {
    const [dashboard, setDashboard] =
      useState<DataEntryDashboardData | null>(null);

    const [isLoading, setIsLoading] =
      useState<boolean>(false);

    const [error, setError] =
      useState<string | null>(null);

    /* =========================
       Get Dashboard
    ========================= */

    const getDashboard = useCallback(
      async (): Promise<DataEntryDashboardData | null> => {
        try {
          setIsLoading(true);
          setError(null);

          const data =
            await dataEntryDashboardService.getDashboard();

          setDashboard(data);

          return data;
        } catch (error: unknown) {
          const message = getErrorMessage(
            error,
            "Unable to fetch Data Entry dashboard. Please try again."
          );

          setError(message);

          toast.error("Failed to load dashboard", {
            description: message,
          });

          return null;
        } finally {
          setIsLoading(false);
        }
      },
      []
    );

    /* =========================
       Clear Error
    ========================= */

    const clearError = useCallback((): void => {
      setError(null);
    }, []);

    /* =========================
       Return
    ========================= */

    return {
      dashboard,
      getDashboard,
      isLoading,
      error,
      clearError,
    };
  };

export default useDataEntryDashboard;