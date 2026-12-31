
"use client";

import { useEffect, useRef } from "react";

import {
  Bell,
  CheckCheck,
  ArrowRight,
  X,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  Notification,
} from "@/src/types/employee/notification.types";

import NotificationItem from "./NotificationItem";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   PROPS
========================================================= */

interface NotificationDropdownProps {
  notifications: Notification[];
  unreadCount: number;
  loading?: boolean;

  onClose: () => void;

  onNotificationClick?: (
    notification: Notification
  ) => void | Promise<void>;

  onMarkAsRead: (
    uuid: string
  ) => void | Promise<unknown>;

  onMarkAllAsRead: () => void | Promise<unknown>;

  onDelete?: (
    uuid: string
  ) => void | Promise<unknown>;

  onViewAll?: () => void;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function NotificationDropdown({
  notifications,
  unreadCount,
  loading = false,
  onClose,
  onNotificationClick,
  onMarkAsRead,
  onMarkAllAsRead,
  onDelete,
  onViewAll,
}: NotificationDropdownProps) {
  const dropdownRef =
    useRef<HTMLDivElement>(null);

  /* =======================================================
     CLOSE ON OUTSIDE CLICK
  ======================================================= */

  useEffect(() => {
    const handleOutsideClick = (
      event: MouseEvent
    ) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(
          event.target as Node
        )
      ) {
        onClose();
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, [onClose]);

  /* =======================================================
     ESCAPE KEY
  ======================================================= */

  useEffect(() => {
    const handleEscape = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [onClose]);

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      ref={dropdownRef}
      className={`${poppins.className} fixed inset-x-3 top-16 z-50 mx-auto flex max-w-[420px] flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-[0_12px_45px_-12px_rgba(15,23,42,0.20)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mx-0 sm:mt-3 sm:w-[420px]`}
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50">
            <Bell
              size={21}
              className="text-[#2E3192]"
              strokeWidth={2}
            />
          </div>

          <div>
            <h3 className="text-[15px] font-semibold tracking-tight text-gray-900">
              Notifications
            </h3>

            <p className="mt-0.5 text-[11px] font-medium text-gray-500">
              {unreadCount > 0
                ? `${unreadCount} unread notification${
                    unreadCount > 1 ? "s" : ""
                  }`
                : "You're all caught up"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllAsRead}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[11px] font-semibold text-[#2E3192] transition-colors duration-200 hover:bg-indigo-50"
              title="Mark all as read"
            >
              <CheckCheck size={15} />

              <span className="hidden sm:inline">
                Mark all read
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors duration-200 hover:bg-gray-100 hover:text-gray-700"
            aria-label="Close notifications"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* =================================================
          NOTIFICATION SUMMARY
      ================================================= */}

      {!loading && notifications.length > 0 && (
        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/70 px-5 py-2.5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.8px] text-gray-500">
            Recent activity
          </span>

          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold text-[#2E3192]">
            {notifications.length} notifications
          </span>
        </div>
      )}

      {/* =================================================
          NOTIFICATION LIST
      ================================================= */}

      <div className="task-scroll max-h-[65vh] overflow-y-auto bg-white sm:max-h-[420px]">
        {/* LOADING */}

        {loading && (
          <div className="space-y-3 p-4">
            {Array.from({ length: 4 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="flex gap-3 rounded-xl p-3"
                >
                  <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-gray-100" />

                  <div className="min-w-0 flex-1 space-y-2 pt-1">
                    <div className="h-3 w-32 animate-pulse rounded-full bg-gray-100" />

                    <div className="h-3 w-full animate-pulse rounded-full bg-gray-100" />

                    <div className="h-2.5 w-20 animate-pulse rounded-full bg-gray-100" />
                  </div>
                </div>
              )
            )}
          </div>
        )}

        {/* EMPTY */}

        {!loading && notifications.length === 0 && (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-4 flex h-[68px] w-[68px] items-center justify-center rounded-2xl bg-gray-50">
              <Bell
                size={27}
                className="text-gray-400"
                strokeWidth={1.6}
              />
            </div>

            <h4 className="text-sm font-semibold text-gray-800">
              No notifications yet
            </h4>

            <p className="mt-1.5 max-w-[250px] text-[11px] leading-5 text-gray-500">
              You're all caught up. New updates will appear here.
            </p>
          </div>
        )}

        {/* NOTIFICATIONS */}

        {!loading && notifications.length > 0 && (
          <div className="space-y-1 p-2.5">
            {notifications.map((notification) => (
              <NotificationItem
                key={notification.uuid}
                notification={notification}
                onClick={onNotificationClick}
                onMarkAsRead={onMarkAsRead}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* =================================================
          FOOTER
      ================================================= */}

      {!loading &&
        notifications.length > 0 &&
        onViewAll && (
          <div className="border-t border-gray-100 bg-white p-3">
            <button
              type="button"
              onClick={onViewAll}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-50/70 px-4 py-3 text-xs font-semibold text-[#2E3192] transition-all duration-200 hover:bg-indigo-100"
            >
              View all notifications

              <ArrowRight
                size={15}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </button>
          </div>
        )}
    </div>
  );
}
