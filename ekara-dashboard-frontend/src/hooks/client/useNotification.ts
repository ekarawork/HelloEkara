
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import notificationService from "@/src/services/client/notification.service";
import { isAuthenticated } from "@/src/utils/storage";
import type {
  Notification,
  NotificationListQuery,
} from "@/src/types/client/notification.types";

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
      limit: 100,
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

const responseData =
  (response as any)?.data?.data ||
  response?.data;

const rows =
  Array.isArray(responseData)
    ? responseData
    : responseData?.rows || [];

setNotifications(rows);

if (!Array.isArray(responseData) && responseData) {
  setPagination({
    count: responseData.count || 0,
    page: responseData.page || 1,
    limit: responseData.limit || 10,
    totalPages: responseData.totalPages || 0,
  });
}

        if (responseData) {
          setPagination({
            count: responseData.count,
            page: responseData.page,
            limit: responseData.limit,
            totalPages: responseData.totalPages,
          });
        }

        return response;
      } catch (err: any) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to fetch notifications.";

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

        const unreadRows =
          response?.data || [];

        setNotifications(unreadRows);

        const limit =
          query.limit || unreadRows.length || 10;

        setPagination({
          count: unreadRows.length,
          page: query.page || 1,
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

        const count =
          Number(response?.data?.count || 0);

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

        const existing =
          notifications.find(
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

        const existing =
          notifications.find(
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

        const existing =
          notifications.find(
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
      // Do not call notification APIs after logout.
      if (!isAuthenticated()) {
        setNotifications([]);
        setUnreadCount(0);
        setPagination({
          count: 0,
          page: 1,
          limit: 100,
          totalPages: 0,
        });
        return;
      }

      try {
        setError(null);

        await Promise.all([
          getNotifications({
            page: 1,
            limit: 100,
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
    // Do not load notifications without authentication.
    if (!isAuthenticated()) {
      setNotifications([]);
      setUnreadCount(0);
      setPagination({
        count: 0,
        page: 1,
        limit: 100,
        totalPages: 0,
      });
      return;
    }

    const loadNotificationData = async () => {
      try {
        await Promise.all([
          getNotifications({
            page: 1,
            limit: 100,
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