
"use client";

import {
  useCallback,
  useState,
} from "react";

import { toast } from "sonner";

import {
  employeeLeaveService,
} from "@/src/services/employee/employeeLeave.service";

import {
  CreateEmployeeLeavePayload,
  EmployeeLeaveDashboardQuery,
  EmployeeLeaveDashboardData,
  EmployeeLeave,
  AdminEmployeeLeaveDashboardQuery,
  ApproveEmployeeLeavePayload,
  RejectEmployeeLeavePayload,
} from "@/src/types/employee/employeeLeave.types";

/* =========================================================
   RETURN TYPE
========================================================= */

interface UseEmployeeLeaveReturn {
  createEmployeeLeave: (
    payload: CreateEmployeeLeavePayload
  ) => Promise<EmployeeLeave | null>;

  getEmployeeLeaves: (
    query?: EmployeeLeaveDashboardQuery
  ) => Promise<EmployeeLeaveDashboardData | null>;

  getEmployeeLeave: (
    uuid: string
  ) => Promise<EmployeeLeave | null>;

  cancelEmployeeLeave: (
    uuid: string
  ) => Promise<EmployeeLeave | null>;

  getAllEmployeeLeaves: (
    query?: AdminEmployeeLeaveDashboardQuery
  ) => Promise<EmployeeLeaveDashboardData | null>;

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
  isDetailsLoading: boolean;
  isCreating: boolean;
  isCancelling: boolean;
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

const useEmployeeLeave =
  (): UseEmployeeLeaveReturn => {
    /* =======================================================
       STATE
    ======================================================= */

    const [isLoading, setIsLoading] =
      useState<boolean>(false);

    const [isDetailsLoading, setIsDetailsLoading] =
      useState<boolean>(false);

    const [isCreating, setIsCreating] =
      useState<boolean>(false);

    const [isCancelling, setIsCancelling] =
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
       CREATE EMPLOYEE LEAVE REQUEST
    ======================================================= */

    const createEmployeeLeave =
      useCallback(
        async (
          payload: CreateEmployeeLeavePayload
        ): Promise<EmployeeLeave | null> => {
          if (isCreating) {
            return null;
          }

          try {
            setIsCreating(true);
            setError(null);

            const leave =
              await employeeLeaveService
                .createEmployeeLeave(payload);

            toast.success(
              "Leave request submitted successfully."
            );

            return leave;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to submit employee leave request."
              );

            setError(message);

            toast.error(
              "Failed to submit leave request",
              {
                description: message,
              }
            );

            return null;
          } finally {
            setIsCreating(false);
          }
        },
        [isCreating]
      );

    /* =======================================================
       GET EMPLOYEE LEAVE DASHBOARD
    ======================================================= */

    const getEmployeeLeaves =
      useCallback(
        async (
          query?: EmployeeLeaveDashboardQuery
        ): Promise<EmployeeLeaveDashboardData | null> => {
          try {
            setIsLoading(true);
            setError(null);

            const data =
              await employeeLeaveService
                .getEmployeeLeaves(query);

            return data;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to fetch employee leave requests."
              );

            setError(message);

            toast.error(
              "Failed to load leave requests",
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
       GET EMPLOYEE LEAVE DETAILS
    ======================================================= */

    const getEmployeeLeave =
      useCallback(
        async (
          uuid: string
        ): Promise<EmployeeLeave | null> => {
          try {
            setIsDetailsLoading(true);
            setError(null);

            const leave =
              await employeeLeaveService
                .getEmployeeLeave(uuid);

            return leave;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to fetch employee leave details."
              );

            setError(message);

            toast.error(
              "Failed to load leave details",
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
       CANCEL EMPLOYEE LEAVE REQUEST
    ======================================================= */

    const cancelEmployeeLeave =
      useCallback(
        async (
          uuid: string
        ): Promise<EmployeeLeave | null> => {
          if (isCancelling) {
            return null;
          }

          try {
            setIsCancelling(true);
            setProcessingLeaveUuid(uuid);
            setError(null);

            const cancelledLeave =
              await employeeLeaveService
                .cancelEmployeeLeave(uuid);

            toast.success(
              "Leave request cancelled successfully."
            );

            return cancelledLeave;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to cancel employee leave request."
              );

            setError(message);

            toast.error(
              "Failed to cancel leave request",
              {
                description: message,
              }
            );

            return null;
          } finally {
            setIsCancelling(false);
            setProcessingLeaveUuid(null);
          }
        },
        [isCancelling]
      );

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
                "Unable to fetch all employee leave requests."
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
                "Unable to fetch admin employee leave details."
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
      createEmployeeLeave,
      getEmployeeLeaves,
      getEmployeeLeave,
      cancelEmployeeLeave,

      getAllEmployeeLeaves,
      getAdminEmployeeLeave,
      approveEmployeeLeave,
      rejectEmployeeLeave,

      isLoading,
      isDetailsLoading,
      isCreating,
      isCancelling,
      isApproving,
      isRejecting,

      processingLeaveUuid,

      error,
      clearError,
    };
  };

export default useEmployeeLeave;
