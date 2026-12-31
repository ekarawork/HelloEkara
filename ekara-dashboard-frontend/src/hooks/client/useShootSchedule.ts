"use client";

import {
  useCallback,
  useState,
} from "react";

import { toast } from "sonner";

import {
  shootScheduleService,
} from "@/src/services/client/shootSchedule.service";

import type {
  ClientShootSchedule,
  ClientShootScheduleListQuery,
  ClientShootScheduleListData,
  ClientShootScheduleStatsQuery,
  ClientShootScheduleStats,
} from "@/src/types/client/shootSchedule.types";

/* =========================================================
   RETURN TYPE
========================================================= */

interface UseShootScheduleReturn {
  getShootSchedules: (
    query?: ClientShootScheduleListQuery
  ) => Promise<ClientShootScheduleListData | null>;

  getShootSchedule: (
    uuid: string
  ) => Promise<ClientShootSchedule | null>;

  getShootScheduleStats: (
    query?: ClientShootScheduleStatsQuery
  ) => Promise<ClientShootScheduleStats | null>;

  getUpcomingShootSchedules: () => Promise<
    ClientShootSchedule[] | null
  >;

  getOverdueShootSchedules: () => Promise<
    ClientShootSchedule[] | null
  >;

  approveShootSchedule: (
  uuid: string
) => Promise<ClientShootSchedule | null>;

isApproving: boolean;

approvingShootUuid: string | null;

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

      const [isApproving, setIsApproving] =
  useState<boolean>(false);

const [approvingShootUuid, setApprovingShootUuid] =
  useState<string | null>(null);

    const [error, setError] =
      useState<string | null>(null);

    /* =======================================================
       GET CLIENT SHOOT SCHEDULES
    ======================================================= */

    const getShootSchedules = useCallback(
      async (
        query?: ClientShootScheduleListQuery
      ): Promise<ClientShootScheduleListData | null> => {
        try {
          setIsLoading(true);
          setError(null);

          const data =
            await shootScheduleService.getShootSchedules(
              query
            );

          return data;
        } catch (error: unknown) {
          const message = getErrorMessage(
            error,
            "Unable to fetch Shoot Schedules."
          );

          setError(message);

          toast.error(
            "Failed to load Shoot Schedules",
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
       GET CLIENT SHOOT SCHEDULE DETAILS
    ======================================================= */

    const getShootSchedule = useCallback(
      async (
        uuid: string
      ): Promise<ClientShootSchedule | null> => {
        try {
          setIsDetailsLoading(true);
          setError(null);

          const data =
            await shootScheduleService.getShootSchedule(
              uuid
            );

          return data;
        } catch (error: unknown) {
          const message = getErrorMessage(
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
       GET CLIENT SHOOT SCHEDULE STATS
    ======================================================= */

    const getShootScheduleStats = useCallback(
      async (
        query?: ClientShootScheduleStatsQuery
      ): Promise<ClientShootScheduleStats | null> => {
        try {
          setIsStatsLoading(true);
          setError(null);

          const data =
            await shootScheduleService.getShootScheduleStats(
              query
            );

          return data;
        } catch (error: unknown) {
          const message = getErrorMessage(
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
       GET UPCOMING SHOOT SCHEDULES
    ======================================================= */

    const getUpcomingShootSchedules = useCallback(
      async (): Promise<ClientShootSchedule[] | null> => {
        try {
          setIsUpcomingLoading(true);
          setError(null);

          const data =
            await shootScheduleService.getUpcomingShootSchedules();

          return data;
        } catch (error: unknown) {
          const message = getErrorMessage(
            error,
            "Unable to fetch Upcoming Shoot Schedules."
          );

          setError(message);

          toast.error(
            "Failed to load Upcoming Shoot Schedules",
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
       GET OVERDUE SHOOT SCHEDULES
    ======================================================= */

    const getOverdueShootSchedules = useCallback(
      async (): Promise<ClientShootSchedule[] | null> => {
        try {
          setIsOverdueLoading(true);
          setError(null);

          const data =
            await shootScheduleService.getOverdueShootSchedules();

          return data;
        } catch (error: unknown) {
          const message = getErrorMessage(
            error,
            "Unable to fetch Overdue Shoot Schedules."
          );

          setError(message);

          toast.error(
            "Failed to load Overdue Shoot Schedules",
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
   APPROVE CLIENT SHOOT SCHEDULE
======================================================= */

const approveShootSchedule = useCallback(
  async (
    uuid: string
  ): Promise<ClientShootSchedule | null> => {
    try {
      setIsApproving(true);
      setApprovingShootUuid(uuid);
      setError(null);

      const data =
        await shootScheduleService.approveShootSchedule(
          uuid
        );

      toast.success("Shoot Schedule approved successfully.");

      return data;
    } catch (error: unknown) {
      const message = getErrorMessage(
        error,
        "Unable to approve Shoot Schedule."
      );

      setError(message);

      toast.error("Failed to approve Shoot Schedule", {
        description: message,
      });

      return null;
    } finally {
      setIsApproving(false);
      setApprovingShootUuid(null);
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
      getShootSchedules,
      getShootSchedule,
      getShootScheduleStats,
      getUpcomingShootSchedules,
      getOverdueShootSchedules,
      approveShootSchedule,
      isApproving,
      approvingShootUuid,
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