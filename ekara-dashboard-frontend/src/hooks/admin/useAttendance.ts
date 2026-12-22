"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import { attendanceService } from "@/src/services/admin/attendance.service";

import {
  AdminAttendanceListQuery,
  AdminAttendanceStatsQuery,
  AdminAttendanceCalendarQuery,
  AdminEmployeeAttendanceHistoryQuery,
  AdminAttendanceEmployeeQuery,
  AdminEmployeeAttendanceDetails,
  AdminAttendanceListData,
  AdminAttendanceStats,
  AdminAttendanceCalendarData,
  AdminAttendanceRecord,
  AdminEmployeeAttendanceHistoryData, 
  AdminAttendanceEmployeeData,
  AdminAttendanceExportQuery,
AdminAttendanceExportData,
} from "@/src/types/admin/attendance.types";

/* =========================================================
   HOOK RETURN TYPE
========================================================= */

interface UseAttendanceReturn {
  getAllAttendances: (
    query?: AdminAttendanceListQuery
  ) => Promise<AdminAttendanceListData | null>;

  getAttendanceStats: (
    query?: AdminAttendanceStatsQuery
  ) => Promise<AdminAttendanceStats | null>;

  getAttendanceCalendar: (
    query: AdminAttendanceCalendarQuery
  ) => Promise<AdminAttendanceCalendarData | null>;

  getAttendanceDetails: (
    uuid: string
  ) => Promise<AdminAttendanceRecord | null>;

  getEmployeeAttendanceDetails: (
  employeeUuid: string,
  attendanceDate: string
) => Promise<AdminEmployeeAttendanceDetails | null>;

  getEmployeeAttendanceHistory: (
    employeeUuid: string,
    query?: AdminEmployeeAttendanceHistoryQuery
  ) => Promise<AdminEmployeeAttendanceHistoryData | null>;

  getAttendanceEmployees: (
    query?: AdminAttendanceEmployeeQuery
  ) => Promise<AdminAttendanceEmployeeData | null>;

  exportAttendance: (
  query: AdminAttendanceExportQuery
) => Promise<AdminAttendanceExportData | null>;

isExporting: boolean;

  refreshAttendance: (
    query?: AdminAttendanceListQuery,
    statsQuery?: AdminAttendanceStatsQuery
  ) => Promise<boolean>;

  isLoading: boolean;
  isRefreshing: boolean;
  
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

const useAttendance = (): UseAttendanceReturn => {
  const [isLoading, setIsLoading] =
    useState<boolean>(false);

  const [isRefreshing, setIsRefreshing] =
    useState<boolean>(false);

    const [isExporting, setIsExporting] =
  useState<boolean>(false);

  const [error, setError] =
    useState<string | null>(null);

  /* =========================================================
     GET ALL ATTENDANCES
  ========================================================= */

  const getAllAttendances = useCallback(
    async (
      query?: AdminAttendanceListQuery
    ): Promise<AdminAttendanceListData | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await attendanceService.getAllAttendances(
            query
          );

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch attendance records."
        );

        setError(message);

        toast.error(
          "Failed to load attendance",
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

  /* =========================================================
     GET ATTENDANCE STATISTICS
  ========================================================= */

  const getAttendanceStats = useCallback(
    async (
      query?: AdminAttendanceStatsQuery
    ): Promise<AdminAttendanceStats | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await attendanceService.getAttendanceStats(
            query
          );

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch attendance statistics."
        );

        setError(message);

        toast.error(
          "Failed to load attendance statistics",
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

  /* =========================================================
     GET ATTENDANCE CALENDAR
  ========================================================= */

  const getAttendanceCalendar = useCallback(
    async (
      query: AdminAttendanceCalendarQuery
    ): Promise<AdminAttendanceCalendarData | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await attendanceService.getAttendanceCalendar(
            query
          );

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch attendance calendar."
        );

        setError(message);

        toast.error(
          "Failed to load attendance calendar",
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

  /* =========================================================
     GET ATTENDANCE DETAILS
  ========================================================= */

  const getAttendanceDetails = useCallback(
    async (
      uuid: string
    ): Promise<AdminAttendanceRecord | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await attendanceService.getAttendanceDetails(
            uuid
          );

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch attendance details."
        );

        setError(message);

        toast.error(
          "Failed to load attendance details",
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


/* =========================================================
   GET EMPLOYEE ATTENDANCE DETAILS
========================================================= */

const getEmployeeAttendanceDetails = useCallback(
  async (
    employeeUuid: string,
    attendanceDate: string
  ): Promise<AdminEmployeeAttendanceDetails | null> => {
    try {
      setIsLoading(true);
      setError(null);

      const data =
        await attendanceService.getEmployeeAttendanceDetails(
          employeeUuid,
          attendanceDate
        );

      return data;
    } catch (error: unknown) {
      const message = getErrorMessage(
        error,
        "Unable to fetch employee attendance details."
      );

      setError(message);

      toast.error(
        "Failed to load employee attendance details",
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

  /* =========================================================
     GET EMPLOYEE ATTENDANCE HISTORY
  ========================================================= */

  const getEmployeeAttendanceHistory = useCallback(
    async (
      employeeUuid: string,
      query?: AdminEmployeeAttendanceHistoryQuery
    ): Promise<AdminEmployeeAttendanceHistoryData | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await attendanceService.getEmployeeAttendanceHistory(
            employeeUuid,
            query
          );

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch employee attendance history."
        );

        setError(message);

        toast.error(
          "Failed to load employee attendance history",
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

  /* =========================================================
     GET ATTENDANCE EMPLOYEES
  ========================================================= */

  const getAttendanceEmployees = useCallback(
    async (
      query?: AdminAttendanceEmployeeQuery
    ): Promise<AdminAttendanceEmployeeData | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await attendanceService.getAttendanceEmployees(
            query
          );

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch attendance employees."
        );

        setError(message);

        toast.error(
          "Failed to load attendance employees",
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

  /* =========================================================
   EXPORT ATTENDANCE DATA
========================================================= */

const exportAttendance = useCallback(
  async (
    query: AdminAttendanceExportQuery
  ): Promise<AdminAttendanceExportData | null> => {
    try {
      setIsExporting(true);
      setError(null);

      const data =
        await attendanceService.exportAttendance(
          query
        );

      if (!data.rows.length) {
        toast.info(
          "No attendance records found for export."
        );

        return data;
      }

      toast.success(
        "Attendance export data fetched successfully."
      );

      return data;
    } catch (error: unknown) {
      const message = getErrorMessage(
        error,
        "Unable to export attendance data."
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
      setIsExporting(false);
    }
  },
  []
);

  /* =========================================================
     REFRESH ATTENDANCE
  ========================================================= */

  const refreshAttendance = useCallback(
    async (
      query?: AdminAttendanceListQuery,
      statsQuery?: AdminAttendanceStatsQuery
    ): Promise<boolean> => {
      try {
        setIsRefreshing(true);
        setError(null);

        const [
          attendanceResult,
          statsResult,
        ] = await Promise.all([
          attendanceService.getAllAttendances(
            query
          ),

          attendanceService.getAttendanceStats(
            statsQuery
          ),
        ]);

        if (!attendanceResult || !statsResult) {
          throw new Error(
            "Unable to refresh attendance data."
          );
        }

        toast.success(
          "Attendance refreshed successfully"
        );

        return true;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to refresh attendance data."
        );

        setError(message);

        toast.error(
          "Attendance refresh failed",
          {
            description: message,
          }
        );

        return false;
      } finally {
        setIsRefreshing(false);
      }
    },
    []
  );

  /* =========================================================
     CLEAR ERROR
  ========================================================= */

  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  /* =========================================================
     RETURN
  ========================================================= */

return {
  getAllAttendances,
  getAttendanceStats,
  getAttendanceCalendar,
  getAttendanceDetails,
  getEmployeeAttendanceHistory,
  getAttendanceEmployees,
  getEmployeeAttendanceDetails,
  exportAttendance,
  refreshAttendance,

  isLoading,
  isRefreshing,
  isExporting,

  error,
  clearError,
};
};

export default useAttendance;