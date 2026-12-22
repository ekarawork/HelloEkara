
"use client";

import {
  useCallback,
  useState,
} from "react";

import { toast } from "sonner";

import {
  employeeLeaveService,
} from "@/src/services/admin/employeeLeave.service";

import {
  AdminEmployeeLeaveDashboardQuery,
  AdminEmployeeLeaveStats,
  EmployeeLeaveDashboardData,
  EmployeeLeave,
  ApproveEmployeeLeavePayload,
  RejectEmployeeLeavePayload,
} from "@/src/types/admin/employeeLeave.types";

/* =========================================================
   RETURN TYPE
========================================================= */

interface UseAdminEmployeeLeaveReturn {
  getAllEmployeeLeaves: (
    query?: AdminEmployeeLeaveDashboardQuery
  ) => Promise<EmployeeLeaveDashboardData | null>;

  getEmployeeLeaveStats: () => Promise<AdminEmployeeLeaveStats | null>;

  stats: AdminEmployeeLeaveStats | null;

  getAdminEmployeeLeave: (
    uuid: string
  ) => Promise<EmployeeLeave | null>;

  approveEmployeeLeave: (
    uuid: string,
    payload: ApproveEmployeeLeavePayload
  ) => Promise<EmployeeLeave | null>;

  rejectEmployeeLeave: (
    uuid: string,
    payload: RejectEmployeeLeavePayload
  ) => Promise<EmployeeLeave | null>;

  isLoading: boolean;
  isStatsLoading: boolean;
  isDetailsLoading: boolean;
  isApproving: boolean;
  isRejecting: boolean;

  processingLeaveUuid: string | null;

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

const useAdminEmployeeLeave =
  (): UseAdminEmployeeLeaveReturn => {

    /* =======================================================
       STATE
    ======================================================= */

    const [stats, setStats] =
      useState<AdminEmployeeLeaveStats | null>(null);

    const [isLoading, setIsLoading] =
      useState<boolean>(false);

    const [isStatsLoading, setIsStatsLoading] =
      useState<boolean>(false);

    const [isDetailsLoading, setIsDetailsLoading] =
      useState<boolean>(false);

    const [isApproving, setIsApproving] =
      useState<boolean>(false);

    const [isRejecting, setIsRejecting] =
      useState<boolean>(false);

    const [processingLeaveUuid, setProcessingLeaveUuid] =
      useState<string | null>(null);

    const [error, setError] =
      useState<string | null>(null);

    /* =======================================================
       GET ALL EMPLOYEE LEAVES - ADMIN
    ======================================================= */

    const getAllEmployeeLeaves =
      useCallback(
        async (
          query?: AdminEmployeeLeaveDashboardQuery
        ): Promise<EmployeeLeaveDashboardData | null> => {
          try {
            setIsLoading(true);
            setError(null);

            const data =
              await employeeLeaveService
                .getAllEmployeeLeaves(query);

            return data;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to fetch employee leave requests."
              );

            setError(message);

            toast.error(
              "Failed to load employee leave requests",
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
       GET EMPLOYEE LEAVE STATISTICS - ADMIN
    ======================================================= */

    const getEmployeeLeaveStats =
      useCallback(
        async (): Promise<AdminEmployeeLeaveStats | null> => {
          try {
            setIsStatsLoading(true);
            setError(null);

            const response =
              await employeeLeaveService
                .getEmployeeLeaveStats();

            setStats(response);

            return response;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to fetch employee leave statistics."
              );

            setStats(null);
            setError(message);

            toast.error(
              "Failed to load leave statistics",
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
       GET EMPLOYEE LEAVE DETAILS - ADMIN
    ======================================================= */

    const getAdminEmployeeLeave =
      useCallback(
        async (
          uuid: string
        ): Promise<EmployeeLeave | null> => {
          try {
            setIsDetailsLoading(true);
            setError(null);

            const leave =
              await employeeLeaveService
                .getAdminEmployeeLeave(uuid);

            return leave;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to fetch employee leave details."
              );

            setError(message);

            toast.error(
              "Failed to load employee leave details",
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
       APPROVE EMPLOYEE LEAVE
    ======================================================= */

    const approveEmployeeLeave =
      useCallback(
        async (
          uuid: string,
          payload: ApproveEmployeeLeavePayload
        ): Promise<EmployeeLeave | null> => {
          if (isApproving || isRejecting) {
            return null;
          }

          try {
            setIsApproving(true);
            setProcessingLeaveUuid(uuid);
            setError(null);

            const approvedLeave =
              await employeeLeaveService
                .approveEmployeeLeave(
                  uuid,
                  payload
                );

            toast.success(
              "Employee leave approved successfully."
            );

            return approvedLeave;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to approve employee leave request."
              );

            setError(message);

            toast.error(
              "Failed to approve leave request",
              {
                description: message,
              }
            );

            return null;
          } finally {
            setIsApproving(false);
            setProcessingLeaveUuid(null);
          }
        },
        [isApproving, isRejecting]
      );

    /* =======================================================
       REJECT EMPLOYEE LEAVE
    ======================================================= */

    const rejectEmployeeLeave =
      useCallback(
        async (
          uuid: string,
          payload: RejectEmployeeLeavePayload
        ): Promise<EmployeeLeave | null> => {
          if (isRejecting || isApproving) {
            return null;
          }

          try {
            setIsRejecting(true);
            setProcessingLeaveUuid(uuid);
            setError(null);

            const rejectedLeave =
              await employeeLeaveService
                .rejectEmployeeLeave(
                  uuid,
                  payload
                );

            toast.success(
              "Employee leave rejected successfully."
            );

            return rejectedLeave;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to reject employee leave request."
              );

            setError(message);

            toast.error(
              "Failed to reject leave request",
              {
                description: message,
              }
            );

            return null;
          } finally {
            setIsRejecting(false);
            setProcessingLeaveUuid(null);
          }
        },
        [isRejecting, isApproving]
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
      getAllEmployeeLeaves,
      getEmployeeLeaveStats,
      stats,
      getAdminEmployeeLeave,
      approveEmployeeLeave,
      rejectEmployeeLeave,

      isLoading,
      isStatsLoading,
      isDetailsLoading,
      isApproving,
      isRejecting,

      processingLeaveUuid,

      error,
      clearError,
    };
  };

export default useAdminEmployeeLeave;
