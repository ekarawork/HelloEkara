
"use client";

import {
  useCallback,
  useRef,
  useState,
} from "react";

import { toast } from "sonner";

import {
  employeeAttendanceService,
} from "@/src/services/employee/attendance.service";

import type {
  EmployeeAttendance,
  EmployeeAttendanceHistoryQuery,
  EmployeeAttendanceHistoryData,
  EmployeeAttendanceExportQuery,
  EmployeeAttendanceExportData,
  TodayEmployeeAttendanceData,
} from "@/src/types/employee/attendance.types";

/* =========================================================
   RETURN TYPE
========================================================= */

interface UseEmployeeAttendanceReturn {
  checkInEmployee: () => Promise<EmployeeAttendance | null>;

  checkOutEmployee: () => Promise<EmployeeAttendance | null>;

  getTodayEmployeeAttendance: () => Promise<TodayEmployeeAttendanceData | null>;

  getEmployeeAttendanceHistory: (
    query?: EmployeeAttendanceHistoryQuery
  ) => Promise<EmployeeAttendanceHistoryData | null>;

  exportEmployeeAttendance: (
    query: EmployeeAttendanceExportQuery
  ) => Promise<EmployeeAttendanceExportData | null>;

  isLoading: boolean;
  isHistoryLoading: boolean;
  isCheckingIn: boolean;
  isCheckingOut: boolean;
  isExporting: boolean;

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

const useEmployeeAttendance =
  (): UseEmployeeAttendanceReturn => {

    /* =======================================================
       STATE
    ======================================================= */

    const [isLoading, setIsLoading] =
      useState<boolean>(false);

    const [isHistoryLoading, setIsHistoryLoading] =
      useState<boolean>(false);

    const [isCheckingIn, setIsCheckingIn] =
      useState<boolean>(false);

    const [isCheckingOut, setIsCheckingOut] =
      useState<boolean>(false);

    const [isExporting, setIsExporting] =
      useState<boolean>(false);

    const [error, setError] =
      useState<string | null>(null);

    /* =======================================================
       REQUEST LOCKS
    ======================================================= */

    const checkInLock = useRef(false);
    const checkOutLock = useRef(false);
    const exportLock = useRef(false);

    /* =======================================================
       EMPLOYEE - CHECK IN
    ======================================================= */

    const checkInEmployee =
      useCallback(
        async (): Promise<EmployeeAttendance | null> => {
          if (
            checkInLock.current ||
            checkOutLock.current
          ) {
            return null;
          }

          try {
            checkInLock.current = true;

            setIsCheckingIn(true);
            setError(null);

            const attendance =
              await employeeAttendanceService
                .checkInEmployee();

            toast.success(
              "Checked in successfully."
            );

            return attendance;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to check in."
              );

            setError(message);

            toast.error(
              "Check In failed",
              {
                description: message,
              }
            );

            return null;
          } finally {
            checkInLock.current = false;
            setIsCheckingIn(false);
          }
        },
        []
      );

    /* =======================================================
       EMPLOYEE - CHECK OUT
    ======================================================= */

    const checkOutEmployee =
      useCallback(
        async (): Promise<EmployeeAttendance | null> => {
          if (
            checkOutLock.current ||
            checkInLock.current
          ) {
            return null;
          }

          try {
            checkOutLock.current = true;

            setIsCheckingOut(true);
            setError(null);

            const attendance =
              await employeeAttendanceService
                .checkOutEmployee();

            toast.success(
              "Checked out successfully."
            );

            return attendance;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to check out."
              );

            setError(message);

            toast.error(
              "Check Out failed",
              {
                description: message,
              }
            );

            return null;
          } finally {
            checkOutLock.current = false;
            setIsCheckingOut(false);
          }
        },
        []
      );

    /* =======================================================
       EMPLOYEE - GET TODAY ATTENDANCE
    ======================================================= */

    const getTodayEmployeeAttendance =
      useCallback(
        async (): Promise<TodayEmployeeAttendanceData | null> => {
          try {
            setIsLoading(true);
            setError(null);

            const attendance =
              await employeeAttendanceService
                .getTodayEmployeeAttendance();

            return attendance;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to fetch today's attendance."
              );

            setError(message);

            toast.error(
              "Failed to load today's attendance",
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
       EMPLOYEE - GET ATTENDANCE HISTORY
    ======================================================= */

    const getEmployeeAttendanceHistory =
      useCallback(
        async (
          query?: EmployeeAttendanceHistoryQuery
        ): Promise<EmployeeAttendanceHistoryData | null> => {
          try {
            setIsHistoryLoading(true);
            setError(null);

            const history =
              await employeeAttendanceService
                .getEmployeeAttendanceHistory(query);

            return history;
          } catch (error: unknown) {
            const message =
              getErrorMessage(
                error,
                "Unable to fetch attendance history."
              );

            setError(message);

            toast.error(
              "Failed to load attendance history",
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

    /* =======================================================
       EMPLOYEE - EXPORT ATTENDANCE
    ======================================================= */

    const exportEmployeeAttendance =
      useCallback(
        async (
          query: EmployeeAttendanceExportQuery
        ): Promise<EmployeeAttendanceExportData | null> => {

          if (exportLock.current) {
            return null;
          }

          try {
            exportLock.current = true;

            setIsExporting(true);
            setError(null);

            const attendanceExport =
              await employeeAttendanceService
                .exportEmployeeAttendance(query);

            toast.success(
              "Attendance data fetched successfully."
            );

            return attendanceExport;

          } catch (error: unknown) {

            const message =
              getErrorMessage(
                error,
                "Unable to export attendance."
              );

            setError(message);

            toast.error(
              "Attendance export failed",
              {
                description: message,
              }
            );

            return null;

          } finally {
            exportLock.current = false;
            setIsExporting(false);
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
      checkInEmployee,
      checkOutEmployee,

      getTodayEmployeeAttendance,
      getEmployeeAttendanceHistory,
      exportEmployeeAttendance,

      isLoading,
      isHistoryLoading,
      isCheckingIn,
      isCheckingOut,
      isExporting,

      error,
      clearError,
    };
  };

export default useEmployeeAttendance;
