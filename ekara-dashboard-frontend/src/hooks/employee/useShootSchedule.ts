"use client";

import {
  useCallback,
  useState,
} from "react";

import { toast } from "sonner";

import {
  shootScheduleService,
} from "@/src/services/employee/shootSchedule.service";

import type {
  EmployeeShootSchedule,
  EmployeeShootScheduleDashboardQuery,
  EmployeeShootScheduleDashboardData,
  EmployeeShootScheduleStats,
  EmployeeShootScheduleStatsQuery,
  EmployeeUpcomingShootSchedulesQuery,
  EmployeeOverdueShootSchedulesQuery,
} from "@/src/types/employee/shootSchedule.types";

/* =========================================================
   RETURN TYPE
========================================================= */

interface UseShootScheduleReturn {
  getShootScheduleDashboard: (
    query?: EmployeeShootScheduleDashboardQuery
  ) => Promise<EmployeeShootScheduleDashboardData | null>;

  getShootSchedule: (
    uuid: string
  ) => Promise<EmployeeShootSchedule | null>;

  getShootScheduleStats: (
    query?: EmployeeShootScheduleStatsQuery
  ) => Promise<EmployeeShootScheduleStats | null>;

  getUpcomingShootSchedules: (
    query: EmployeeUpcomingShootSchedulesQuery
  ) => Promise<EmployeeShootSchedule[] | null>;

  getOverdueShootSchedules: (
    query: EmployeeOverdueShootSchedulesQuery
  ) => Promise<EmployeeShootSchedule[] | null>;

  isLoading: boolean;
  isDetailsLoading: boolean;
  isStatsLoading: boolean;
  isUpcomingLoading: boolean;
  isOverdueLoading: boolean;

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

const useShootSchedule =
  (): UseShootScheduleReturn => {

    /* =======================================================
       STATE
    ======================================================= */

    const [isLoading, setIsLoading] =
      useState<boolean>(false);

    const [isDetailsLoading, setIsDetailsLoading] =
      useState<boolean>(false);

    const [isStatsLoading, setIsStatsLoading] =
      useState<boolean>(false);

    const [isUpcomingLoading, setIsUpcomingLoading] =
      useState<boolean>(false);

    const [isOverdueLoading, setIsOverdueLoading] =
      useState<boolean>(false);

    const [error, setError] =
      useState<string | null>(null);

    /* =======================================================
       GET EMPLOYEE SHOOT SCHEDULE DASHBOARD
    ======================================================= */

    const getShootScheduleDashboard =
      useCallback(
        async (
          query?: EmployeeShootScheduleDashboardQuery
        ): Promise<EmployeeShootScheduleDashboardData | null> => {
          try {
            setIsLoading(true);
            setError(null);

            const data =
              await shootScheduleService
                .getShootScheduleDashboard(query);

            return data;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to fetch Shoot Schedule dashboard data."
              );

            setError(message);

            toast.error(
              "Failed to load Shoot Schedule dashboard",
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
       GET EMPLOYEE SHOOT SCHEDULE DETAILS
    ======================================================= */

    const getShootSchedule =
      useCallback(
        async (
          uuid: string
        ): Promise<EmployeeShootSchedule | null> => {
          try {
            setIsDetailsLoading(true);
            setError(null);

            const schedule =
              await shootScheduleService
                .getShootSchedule(uuid);

            return schedule;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to fetch Shoot Schedule details."
              );

            setError(message);

            toast.error(
              "Failed to load Shoot Schedule details",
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
       GET EMPLOYEE SHOOT SCHEDULE STATS
    ======================================================= */

    const getShootScheduleStats =
      useCallback(
        async (
          query?: EmployeeShootScheduleStatsQuery
        ): Promise<EmployeeShootScheduleStats | null> => {
          try {
            setIsStatsLoading(true);
            setError(null);

            const stats =
              await shootScheduleService
                .getShootScheduleStats(query);

            return stats;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to fetch Shoot Schedule statistics."
              );

            setError(message);

            toast.error(
              "Failed to load Shoot Schedule statistics",
              {
                description: message,
              }
            );

            return null;
          } finally {
            setIsStatsLoading(false);
          }
        },
        []
      );

    /* =======================================================
       GET EMPLOYEE UPCOMING SHOOT SCHEDULES
    ======================================================= */

    const getUpcomingShootSchedules =
      useCallback(
        async (
          query: EmployeeUpcomingShootSchedulesQuery
        ): Promise<EmployeeShootSchedule[] | null> => {
          try {
            setIsUpcomingLoading(true);
            setError(null);

            const schedules =
              await shootScheduleService
                .getUpcomingShootSchedules(query);

            return schedules;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to fetch upcoming Shoot Schedules."
              );

            setError(message);

            toast.error(
              "Failed to load upcoming Shoot Schedules",
              {
                description: message,
              }
            );

            return null;
          } finally {
            setIsUpcomingLoading(false);
          }
        },
        []
      );

    /* =======================================================
       GET EMPLOYEE OVERDUE SHOOT SCHEDULES
    ======================================================= */

    const getOverdueShootSchedules =
      useCallback(
        async (
          query: EmployeeOverdueShootSchedulesQuery
        ): Promise<EmployeeShootSchedule[] | null> => {
          try {
            setIsOverdueLoading(true);
            setError(null);

            const schedules =
              await shootScheduleService
                .getOverdueShootSchedules(query);

            return schedules;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to fetch overdue Shoot Schedules."
              );

            setError(message);

            toast.error(
              "Failed to load overdue Shoot Schedules",
              {
                description: message,
              }
            );

            return null;
          } finally {
            setIsOverdueLoading(false);
          }
        },
        []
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
      getShootScheduleDashboard,
      getShootSchedule,
      getShootScheduleStats,
      getUpcomingShootSchedules,
      getOverdueShootSchedules,

      isLoading,
      isDetailsLoading,
      isStatsLoading,
      isUpcomingLoading,
      isOverdueLoading,

      error,
      clearError,
    };
  };

export default useShootSchedule;