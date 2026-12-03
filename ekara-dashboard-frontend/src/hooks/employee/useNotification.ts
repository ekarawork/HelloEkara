
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import notificationService from "@/src/services/employee/notification.service";

import type {
  Notification,
  NotificationListQuery,
} from "@/src/types/employee/notification.types";

/* =========================================================
   HOOK
========================================================= */

const useNotification = () => {
  /* =======================================================
     STATE
  ======================================================= */

  const [notifications, setNotifications] =
    useState<Notification[]>([]);

  const [unreadCount, setUnreadCount] =
    useState<number>(0);

  const [loading, setLoading] =
    useState<boolean>(false);

  const [countLoading, setCountLoading] =
    useState<boolean>(false);

  const [error, setError] =
    useState<string | null>(null);

  const [pagination, setPagination] =
    useState({
      count: 0,
      page: 1,
      limit: 10,
      totalPages: 0,
    });

  /* =======================================================
     GET NOTIFICATIONS
  ======================================================= */

  const getNotifications = useCallback(
    async (
      query: NotificationListQuery = {}
    ) => {
      try {
        setLoading(true);
        setError(null);

        const response =
          await notificationService.getNotifications(
            query
          );


        const responseData: unknown = response?.data;

        let rows: Notification[] = [];

        if (Array.isArray(responseData)) {
        rows = responseData as Notification[];
        } else if (
        responseData &&
        typeof responseData === "object" &&
        "rows" in responseData &&
        Array.isArray(responseData.rows)
        ) {
        rows = responseData.rows as Notification[];
        }


        setNotifications(rows);

        const page = Math.max(
          Number(query.page) || 1,
          1
        );

        const limit = Math.max(
          Number(query.limit) || 10,
          1
        );

        setPagination({
          count: rows.length,
          page,
          limit,
          totalPages:
            rows.length > 0
              ? Math.ceil(rows.length / limit)
              : 0,
        });

        return response;
      } catch (err: any) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to fetch employee notifications.";

        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  /* =======================================================
     GET SINGLE NOTIFICATION
  ======================================================= */

  const getNotification = useCallback(
    async (uuid: string) => {
      try {
        setError(null);

        return await notificationService.getNotification(
          uuid
        );
      } catch (err: any) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to fetch notification.";

        setError(message);
        throw err;
      }
    },
    []
  );

  /* =======================================================
     GET UNREAD NOTIFICATIONS
  ======================================================= */

  const getUnreadNotifications = useCallback(
    async (
      query: NotificationListQuery = {}
    ) => {
      try {
        setLoading(true);
        setError(null);

        const response =
          await notificationService.getUnreadNotifications();

        const unreadRows: Notification[] =
          Array.isArray(response?.data)
            ? response.data
            : [];

        setNotifications(unreadRows);

        const page = Math.max(
          Number(query.page) || 1,
          1
        );

        const limit = Math.max(
          Number(query.limit) || 10,
          1
        );

        setPagination({
          count: unreadRows.length,
          page,
          limit,
          totalPages:
            unreadRows.length > 0
              ? Math.ceil(unreadRows.length / limit)
              : 0,
        });

        return response;
      } catch (err: any) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to fetch unread notifications.";

        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  /* =======================================================
     GET UNREAD NOTIFICATION COUNT
  ======================================================= */

  const getUnreadNotificationCount =
    useCallback(async () => {
      try {
        setCountLoading(true);
        setError(null);

        const response =
          await notificationService.getUnreadNotificationCount();

        const count = Number(
          response?.data?.count || 0
        );

        setUnreadCount(count);

        return count;
      } catch (err: any) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to fetch notification count.";

        setError(message);
        throw err;
      } finally {
        setCountLoading(false);
      }
    }, []);

  /* =======================================================
     MARK NOTIFICATION AS READ
  ======================================================= */

  const markNotificationAsRead = useCallback(
    async (uuid: string) => {
      try {
        setError(null);

        const existing = notifications.find(
          (notification) => notification.uuid === uuid
        );

        const response =
          await notificationService.markNotificationAsRead(
            uuid
          );

        const updatedNotification =
          response?.data;

        setNotifications((current) =>
          current.map((notification) =>
            notification.uuid === uuid
              ? {
                  ...notification,
                  ...(updatedNotification || {}),
                  is_read: true,
                  read_at:
                    updatedNotification?.read_at ||
                    new Date().toISOString(),
                }
              : notification
          )
        );

        if (existing && !existing.is_read) {
          setUnreadCount((current) =>
            Math.max(current - 1, 0)
          );
        }

        return response;
      } catch (err: any) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to mark notification as read.";

        setError(message);
        throw err;
      }
    },
    [notifications]
  );

  /* =======================================================
     MARK NOTIFICATION AS UNREAD
  ======================================================= */

  const markNotificationAsUnread = useCallback(
    async (uuid: string) => {
      try {
        setError(null);

        const existing = notifications.find(
          (notification) => notification.uuid === uuid
        );

        const response =
          await notificationService.markNotificationAsUnread(
            uuid
          );

        const updatedNotification =
          response?.data;

        setNotifications((current) =>
          current.map((notification) =>
            notification.uuid === uuid
              ? {
                  ...notification,
                  ...(updatedNotification || {}),
                  is_read: false,
                  read_at: null,
                }
              : notification
          )
        );

        if (existing && existing.is_read) {
          setUnreadCount((current) => current + 1);
        }

        return response;
      } catch (err: any) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to mark notification as unread.";

        setError(message);
        throw err;
      }
    },
    [notifications]
  );

  /* =======================================================
     MARK ALL NOTIFICATIONS AS READ
  ======================================================= */

  const markAllNotificationsAsRead =
    useCallback(async () => {
      try {
        setError(null);

        const response =
          await notificationService.markAllNotificationsAsRead();

        setNotifications((current) =>
          current.map((notification) => ({
            ...notification,
            is_read: true,
            read_at:
              notification.read_at ||
              new Date().toISOString(),
          }))
        );

        setUnreadCount(0);

        return response;
      } catch (err: any) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to mark all notifications as read.";

        setError(message);
        throw err;
      }
    }, []);

  /* =======================================================
     DELETE NOTIFICATION
  ======================================================= */

  const deleteNotification = useCallback(
    async (uuid: string) => {
      try {
        setError(null);

        const existing = notifications.find(
          (notification) => notification.uuid === uuid
        );

        const response =
          await notificationService.deleteNotification(
            uuid
          );

        setNotifications((current) =>
          current.filter(
            (notification) => notification.uuid !== uuid
          )
        );

        if (existing && !existing.is_read) {
          setUnreadCount((current) =>
            Math.max(current - 1, 0)
          );
        }

        setPagination((current) => ({
          ...current,
          count: Math.max(current.count - 1, 0),
        }));

        return response;
      } catch (err: any) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to delete notification.";

        setError(message);
        throw err;
      }
    },
    [notifications]
  );

  /* =======================================================
     REFRESH NOTIFICATIONS
  ======================================================= */

  const refreshNotifications = useCallback(
    async () => {
      setError(null);

      try {
        await Promise.all([
          getNotifications({
            page: 1,
            limit: 10,
          }),
          getUnreadNotificationCount(),
        ]);
      } catch (err) {
        throw err;
      }
    },
    [
      getNotifications,
      getUnreadNotificationCount,
    ]
  );

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {
    const loadNotificationData = async () => {
      try {
        await Promise.all([
          getNotifications({
            page: 1,
            limit: 10,
          }),
          getUnreadNotificationCount(),
        ]);
      } catch {
        // Errors are handled inside hook methods.
      }
    };

    loadNotificationData();
  }, [
    getNotifications,
    getUnreadNotificationCount,
  ]);

  /* =======================================================
     RETURN
  ======================================================= */

  return {
    /* STATE */

    notifications,
    unreadCount,
    loading,
    countLoading,
    error,
    pagination,

    /* METHODS */

    getNotifications,
    getNotification,
    getUnreadNotifications,
    getUnreadNotificationCount,

    markNotificationAsRead,
    markNotificationAsUnread,
    markAllNotificationsAsRead,

    deleteNotification,
    refreshNotifications,
  };
};

export default useNotification;
