
"use client";

import notificationApi from "@/src/api/employee/notification.api";

import type {
  NotificationListQuery,
} from "@/src/types/employee/notification.types";

/* =========================================================
   GET NOTIFICATIONS
========================================================= */

const getNotifications = async (
  query: NotificationListQuery = {}
) => {
  return await notificationApi.getNotifications(query);
};

/* =========================================================
   GET SINGLE NOTIFICATION
========================================================= */

const getNotification = async (
  uuid: string
) => {
  return await notificationApi.getNotification(uuid);
};

/* =========================================================
   GET UNREAD NOTIFICATIONS
========================================================= */

const getUnreadNotifications = async () => {
  return await notificationApi.getUnreadNotifications();
};

/* =========================================================
   GET UNREAD NOTIFICATION COUNT
========================================================= */

const getUnreadNotificationCount = async () => {
  return await notificationApi.getUnreadNotificationCount();
};

/* =========================================================
   MARK NOTIFICATION AS READ
========================================================= */

const markNotificationAsRead = async (
  uuid: string
) => {
  return await notificationApi.markNotificationAsRead(uuid);
};

/* =========================================================
   MARK NOTIFICATION AS UNREAD
========================================================= */

const markNotificationAsUnread = async (
  uuid: string
) => {
  return await notificationApi.markNotificationAsUnread(uuid);
};

/* =========================================================
   MARK ALL NOTIFICATIONS AS READ
========================================================= */

const markAllNotificationsAsRead = async () => {
  return await notificationApi.markAllNotificationsAsRead();
};

/* =========================================================
   DELETE NOTIFICATION
========================================================= */

const deleteNotification = async (
  uuid: string
) => {
  return await notificationApi.deleteNotification(uuid);
};

/* =========================================================
   EXPORTS
========================================================= */

const notificationService = {
  getNotifications,
  getNotification,
  getUnreadNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markNotificationAsUnread,
  markAllNotificationsAsRead,
  deleteNotification,
};

export default notificationService;
