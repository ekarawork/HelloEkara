
"use client";

import {
  useCallback,
  useState,
} from "react";

import { toast } from "sonner";

import {
  socialCalendarLiveService,
} from "@/src/services/employee/socialCalendarLive.service";

import {
  EmployeeSocialCalendarLiveDashboardQuery,
  EmployeeSocialCalendarLiveDashboardData,
  EmployeeSocialCalendarLive,
  UpdateEmployeeSocialCalendarLiveStatusPayload,
} from "@/src/types/employee/socialCalendarLive.types";

/* =========================================================
   RETURN TYPE
========================================================= */

interface UseSocialCalendarLiveReturn {
  getSocialCalendarLiveDashboard: (
    query?: EmployeeSocialCalendarLiveDashboardQuery
  ) => Promise<EmployeeSocialCalendarLiveDashboardData | null>;

  getSocialCalendarLive: (
    uuid: string
  ) => Promise<EmployeeSocialCalendarLive | null>;

  updateSocialCalendarLiveStatus: (
    uuid: string,
    payload: UpdateEmployeeSocialCalendarLiveStatusPayload
  ) => Promise<EmployeeSocialCalendarLive | null>;

  isLoading: boolean;
  isDetailsLoading: boolean;
  isUpdating: boolean;

  updatingLiveUuid: string | null;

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

const useSocialCalendarLive =
  (): UseSocialCalendarLiveReturn => {
    /* =======================================================
       STATE
    ======================================================= */

    const [isLoading, setIsLoading] =
      useState<boolean>(false);

    const [isDetailsLoading, setIsDetailsLoading] =
      useState<boolean>(false);

    const [isUpdating, setIsUpdating] =
      useState<boolean>(false);

    const [updatingLiveUuid, setUpdatingLiveUuid] =
      useState<string | null>(null);

    const [error, setError] =
      useState<string | null>(null);

    /* =======================================================
       GET SOCIAL CALENDAR LIVE DASHBOARD
    ======================================================= */

    const getSocialCalendarLiveDashboard =
      useCallback(
        async (
          query?: EmployeeSocialCalendarLiveDashboardQuery
        ): Promise<EmployeeSocialCalendarLiveDashboardData | null> => {
          try {
            setIsLoading(true);
            setError(null);

            const data =
              await socialCalendarLiveService
                .getSocialCalendarLiveDashboard(query);

            return data;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to fetch Social Calendar Live dashboard data."
              );

            setError(message);

            toast.error(
              "Failed to load Social Calendar Live dashboard",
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

    /* =======================================================
       GET SOCIAL CALENDAR LIVE DETAILS
    ======================================================= */

    const getSocialCalendarLive =
      useCallback(
        async (
          uuid: string
        ): Promise<EmployeeSocialCalendarLive | null> => {
          try {
            setIsDetailsLoading(true);
            setError(null);

            const live =
              await socialCalendarLiveService
                .getSocialCalendarLive(uuid);

            return live;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to fetch Social Calendar Live details."
              );

            setError(message);

            toast.error(
              "Failed to load Live details",
              {
                description: message,
              }
            );

            return null;
          } finally {
            setIsDetailsLoading(false);
          }
        },
        []
      );

    /* =======================================================
       UPDATE SOCIAL CALENDAR LIVE STATUS
    ======================================================= */

    const updateSocialCalendarLiveStatus =
      useCallback(
        async (
          uuid: string,
          payload: UpdateEmployeeSocialCalendarLiveStatusPayload
        ): Promise<EmployeeSocialCalendarLive | null> => {
          if (isUpdating) {
            return null;
          }

          try {
            setIsUpdating(true);
            setUpdatingLiveUuid(uuid);
            setError(null);

            const updatedLive =
              await socialCalendarLiveService
                .updateSocialCalendarLiveStatus(
                  uuid,
                  payload
                );

            toast.success(
              payload.status === "live"
                ? "Live started successfully."
                : "Live completed successfully."
            );

            return updatedLive;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to update Social Calendar Live status."
              );

            setError(message);

            toast.error(
              "Failed to update Live status",
              {
                description: message,
              }
            );

            return null;
          } finally {
            setIsUpdating(false);
            setUpdatingLiveUuid(null);
          }
        },
        [isUpdating]
      );

    /* =======================================================
       CLEAR ERROR
    ======================================================= */

    const clearError = useCallback(
      (): void => {
        setError(null);
      },
      []
    );

    /* =======================================================
       RETURN
    ======================================================= */

    return {
      getSocialCalendarLiveDashboard,
      getSocialCalendarLive,
      updateSocialCalendarLiveStatus,

      isLoading,
      isDetailsLoading,
      isUpdating,

      updatingLiveUuid,

      error,
      clearError,
    };
  };

export default useSocialCalendarLive;
