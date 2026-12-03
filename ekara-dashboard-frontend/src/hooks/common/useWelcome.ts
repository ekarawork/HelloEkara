
"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import {
  welcomeService,
} from "@/src/services/common/welcome.service";

import {
  MarkWelcomeAsShownRequest,
  WelcomeData,
  WelcomeRole,
} from "@/src/types/common/welcome.types";

/* =========================================================
   RETURN TYPE
========================================================= */

interface UseWelcomeReturn {
  getWelcomeData: (
    role: WelcomeRole
  ) => Promise<WelcomeData | null>;

  markWelcomeAsShown: (
    role: WelcomeRole,
    payload: MarkWelcomeAsShownRequest
  ) => Promise<boolean>;

  isLoading: boolean;
  isMarkingShown: boolean;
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

const useWelcome = (): UseWelcomeReturn => {
  const [isLoading, setIsLoading] =
    useState<boolean>(false);

  const [isMarkingShown, setIsMarkingShown] =
    useState<boolean>(false);

  const [error, setError] =
    useState<string | null>(null);

  /* =======================================================
     GET WELCOME DATA
  ======================================================= */

  const getWelcomeData = useCallback(
    async (
      role: WelcomeRole
    ): Promise<WelcomeData | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await welcomeService.getWelcomeData(role);

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch welcome data."
        );

        setError(message);

        toast.error("Failed to load welcome message", {
          description: message,
        });

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* =======================================================
     MARK WELCOME AS SHOWN
  ======================================================= */

  const markWelcomeAsShown = useCallback(
    async (
      role: WelcomeRole,
      payload: MarkWelcomeAsShownRequest
    ): Promise<boolean> => {
      try {
        setIsMarkingShown(true);
        setError(null);

        await welcomeService.markWelcomeAsShown(
          role,
          payload
        );

        return true;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to mark welcome message as shown."
        );

        setError(message);

        toast.error("Welcome status update failed", {
          description: message,
        });

        return false;
      } finally {
        setIsMarkingShown(false);
      }
    },
    []
  );

  /* =======================================================
     CLEAR ERROR
  ======================================================= */

  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  /* =======================================================
     RETURN
  ======================================================= */

  return {
    getWelcomeData,
    markWelcomeAsShown,
    isLoading,
    isMarkingShown,
    error,
    clearError,
  };
};

export default useWelcome;
