"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import { shootScheduleService } from "@/src/services/admin/shootSchedule.service";

import type {
  ShootSchedule,
  ShootScheduleListQuery,
  ShootScheduleListResponseData,
  CreateShootSchedulePayload,
  UpdateShootSchedulePayload,
  ConfirmShootSchedulePayload,
  DelayShootSchedulePayload,
  CompleteShootSchedulePayload,
  CancelShootSchedulePayload,
} from "@/src/types/admin/shootSchedule.types";

/* =========================================================
   HOOK RETURN TYPE
========================================================= */

interface UseShootScheduleReturn {
  createShootSchedule: (
    payload: CreateShootSchedulePayload
  ) => Promise<ShootSchedule | null>;

  getShootSchedules: (
    query?: ShootScheduleListQuery
  ) => Promise<ShootScheduleListResponseData | null>;

  getShootSchedule: (
    scheduleUuid: string
  ) => Promise<ShootSchedule | null>;

  updateShootSchedule: (
    scheduleUuid: string,
    payload: UpdateShootSchedulePayload
  ) => Promise<ShootSchedule | null>;

  confirmShootSchedule: (
    scheduleUuid: string,
    payload?: ConfirmShootSchedulePayload
  ) => Promise<ShootSchedule | null>;

  delayShootSchedule: (
    scheduleUuid: string,
    payload: DelayShootSchedulePayload
  ) => Promise<ShootSchedule | null>;

  completeShootSchedule: (
    scheduleUuid: string,
    payload?: CompleteShootSchedulePayload
  ) => Promise<ShootSchedule | null>;

  cancelShootSchedule: (
    scheduleUuid: string,
    payload: CancelShootSchedulePayload
  ) => Promise<ShootSchedule | null>;

  deleteShootSchedule: (
    scheduleUuid: string
  ) => Promise<boolean>;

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

const useShootSchedule = (): UseShootScheduleReturn => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  /* ========================= Create Schedule ========================= */

  const createShootSchedule = useCallback(
    async (
      payload: CreateShootSchedulePayload
    ): Promise<ShootSchedule | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await shootScheduleService.createShootSchedule(payload);

        toast.success("Shoot schedule created successfully", {
          description:
            "The client shoot schedule has been added successfully.",
        });

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to create shoot schedule. Please try again."
        );

        setError(message);

        toast.error("Shoot schedule creation failed", {
          description: message,
        });

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Get Schedule List ========================= */

  const getShootSchedules = useCallback(
    async (
      query?: ShootScheduleListQuery
    ): Promise<ShootScheduleListResponseData | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await shootScheduleService.getShootSchedules(query);

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch shoot schedules."
        );

        setError(message);

        toast.error("Failed to load shoot schedules", {
          description: message,
        });

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Get Schedule Details ========================= */

  const getShootSchedule = useCallback(
    async (
      scheduleUuid: string
    ): Promise<ShootSchedule | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await shootScheduleService.getShootSchedule(scheduleUuid);

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch shoot schedule details."
        );

        setError(message);

        toast.error("Failed to load shoot schedule", {
          description: message,
        });

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Update Schedule ========================= */

  const updateShootSchedule = useCallback(
    async (
      scheduleUuid: string,
      payload: UpdateShootSchedulePayload
    ): Promise<ShootSchedule | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await shootScheduleService.updateShootSchedule(
            scheduleUuid,
            payload
          );

        toast.success("Shoot schedule updated successfully", {
          description:
            "The client shoot schedule has been updated successfully.",
        });

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to update shoot schedule."
        );

        setError(message);

        toast.error("Shoot schedule update failed", {
          description: message,
        });

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Confirm Schedule ========================= */

  const confirmShootSchedule = useCallback(
    async (
      scheduleUuid: string,
      payload?: ConfirmShootSchedulePayload
    ): Promise<ShootSchedule | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await shootScheduleService.confirmShootSchedule(
            scheduleUuid,
            payload ?? {}
          );

        toast.success("Shoot schedule confirmed successfully", {
          description:
            "The client shoot schedule has been confirmed.",
        });

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to confirm shoot schedule."
        );

        setError(message);

        toast.error("Shoot schedule confirmation failed", {
          description: message,
        });

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Delay Schedule ========================= */

  const delayShootSchedule = useCallback(
    async (
      scheduleUuid: string,
      payload: DelayShootSchedulePayload
    ): Promise<ShootSchedule | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await shootScheduleService.delayShootSchedule(
            scheduleUuid,
            payload
          );

        toast.success("Shoot schedule delayed successfully", {
          description:
            "The client shoot schedule has been marked as delayed.",
        });

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to delay shoot schedule."
        );

        setError(message);

        toast.error("Shoot schedule delay failed", {
          description: message,
        });

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Complete Schedule ========================= */

  const completeShootSchedule = useCallback(
    async (
      scheduleUuid: string,
      payload?: CompleteShootSchedulePayload
    ): Promise<ShootSchedule | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await shootScheduleService.completeShootSchedule(
            scheduleUuid,
            payload ?? {}
          );

        toast.success("Shoot schedule completed successfully", {
          description:
            "The client shoot schedule has been marked as completed.",
        });

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to complete shoot schedule."
        );

        setError(message);

        toast.error("Shoot schedule completion failed", {
          description: message,
        });

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Cancel Schedule ========================= */

  const cancelShootSchedule = useCallback(
    async (
      scheduleUuid: string,
      payload: CancelShootSchedulePayload
    ): Promise<ShootSchedule | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await shootScheduleService.cancelShootSchedule(
            scheduleUuid,
            payload
          );

        toast.success("Shoot schedule cancelled successfully", {
          description:
            "The client shoot schedule has been cancelled.",
        });

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to cancel shoot schedule."
        );

        setError(message);

        toast.error("Shoot schedule cancellation failed", {
          description: message,
        });

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Delete Schedule ========================= */

  const deleteShootSchedule = useCallback(
    async (
      scheduleUuid: string
    ): Promise<boolean> => {
      try {
        setIsLoading(true);
        setError(null);

        const success =
          await shootScheduleService.deleteShootSchedule(scheduleUuid);

        if (!success) {
          throw new Error("Unable to delete shoot schedule.");
        }

        toast.success("Shoot schedule deleted successfully", {
          description:
            "The client shoot schedule has been deleted successfully.",
        });

        return true;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to delete shoot schedule."
        );

        setError(message);

        toast.error("Shoot schedule deletion failed", {
          description: message,
        });

        return false;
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
    createShootSchedule,
    getShootSchedules,
    getShootSchedule,
    updateShootSchedule,
    confirmShootSchedule,
    delayShootSchedule,
    completeShootSchedule,
    cancelShootSchedule,
    deleteShootSchedule,
    isLoading,
    error,
    clearError,
  };
};

export default useShootSchedule;