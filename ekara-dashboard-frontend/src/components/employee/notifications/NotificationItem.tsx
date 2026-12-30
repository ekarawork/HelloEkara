
"use client";

import {
  Bell,
  Check,
  Trash2,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  Notification,
} from "@/src/types/employee/notification.types";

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

interface NotificationItemProps {
  notification: Notification;

  onClick?: (
    notification: Notification
  ) => void | Promise<void>;

  onMarkAsRead?: (
    uuid: string
  ) => void | Promise<unknown>;

  onDelete?: (
    uuid: string
  ) => void | Promise<unknown>;
}

/* =========================================================
   HELPERS
========================================================= */

const formatNotificationDate = (
  date?: string | null
): string => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  const now = new Date();

  const diffInSeconds = Math.floor(
    (now.getTime() - parsedDate.getTime()) / 1000
  );

  if (diffInSeconds < 60) return "Just now";

  const diffInMinutes = Math.floor(
    diffInSeconds / 60
  );

  if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`;
  }

  const diffInHours = Math.floor(
    diffInMinutes / 60
  );

  if (diffInHours < 24) {
    return `${diffInHours}h ago`;
  }

  const diffInDays = Math.floor(
    diffInHours / 24
  );

  if (diffInDays < 7) {
    return `${diffInDays}d ago`;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/* =========================================================
   FORMAT TYPE
========================================================= */

const formatNotificationType = (
  type?: string | null
): string => {
  if (!type) return "Notification";

  return type
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );
};

/* =========================================================
   COMPONENT
========================================================= */

export default function NotificationItem({
  notification,
  onClick,
  onMarkAsRead,
  onDelete,
}: NotificationItemProps) {
  if (!notification) return null;

  const isUnread = !notification.is_read;

  /* =======================================================
     CLICK
  ======================================================= */

  const handleClick = () => {
    if (onClick) {
      onClick(notification);
    }
  };

  /* =======================================================
     MARK AS READ
  ======================================================= */

  const handleMarkAsRead = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.stopPropagation();

    if (!notification.is_read && onMarkAsRead) {
      onMarkAsRead(notification.uuid);
    }
  };

  /* =======================================================
     DELETE
  ======================================================= */

  const handleDelete = async (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.stopPropagation();

    if (!onDelete) return;

    try {
      await onDelete(notification.uuid);
    } catch {
      // Error is already handled inside useNotification.
    }
  };

  /* =======================================================
     KEYBOARD
  ======================================================= */

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>
  ) => {
    if (
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      handleClick();
    }
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={`${poppins.className} group relative cursor-pointer overflow-hidden rounded-xl border p-3 transition-all duration-200 ${
        isUnread
          ? "border-indigo-100 bg-gradient-to-r from-indigo-50/90 to-blue-50/60 shadow-[0_2px_8px_rgba(46,49,146,0.04)] hover:border-indigo-200 hover:shadow-[0_5px_16px_rgba(46,49,146,0.09)]"
          : "border-gray-100 bg-white hover:border-indigo-100 hover:bg-indigo-50/30 hover:shadow-sm"
      }`}
    >
      {/* UNREAD ACCENT */}

      {isUnread && (
        <div className="absolute bottom-3 left-0 top-3 w-[3px] rounded-r-full bg-gradient-to-b from-[#2E3192] to-blue-400" />
      )}

      {/* MAIN CONTENT */}

      <div className="flex gap-3">
        {/* NOTIFICATION ICON */}

        <div
          className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
            isUnread
              ? "border-indigo-100 bg-white text-[#2E3192] shadow-sm"
              : "border-gray-100 bg-gray-50 text-gray-500"
          }`}
        >
          <Bell
            size={17}
            strokeWidth={1.9}
          />

          {isUnread && (
            <span className="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center rounded-full border-2 border-white bg-red-500" />
          )}
        </div>

        {/* DETAILS */}

        <div className="min-w-0 flex-1">
          {/* TITLE */}

          <div className="flex items-start justify-between gap-2">
            <h4
              className={`min-w-0 truncate text-[12px] leading-5 ${
                isUnread
                  ? "font-semibold text-gray-900"
                  : "font-medium text-gray-700"
              }`}
            >
              {notification.title || "Notification"}
            </h4>

            {isUnread && (
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2E3192]" />
            )}
          </div>

          {/* MESSAGE */}

          <p className="mt-1 line-clamp-2 text-[11px] leading-[1.65] text-gray-600">
            {notification.message}
          </p>

          {/* META */}

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              {notification.type && (
                <span
                  className={`truncate rounded-md border px-2 py-1 text-[9px] font-semibold ${
                    isUnread
                      ? "border-indigo-100 bg-white/80 text-[#2E3192]"
                      : "border-gray-100 bg-gray-50 text-gray-500"
                  }`}
                >
                  {formatNotificationType(
                    notification.type
                  )}
                </span>
              )}

              <span className="shrink-0 text-[9px] font-medium text-gray-400">
                {formatNotificationDate(
                  notification.createdAt
                )}
              </span>
            </div>

            {/* ACTIONS */}

            <div className="flex shrink-0 items-center gap-1 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
              {isUnread && (
                <button
                  type="button"
                  onClick={handleMarkAsRead}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-transparent text-gray-400 transition-all hover:border-indigo-100 hover:bg-white hover:text-[#2E3192]"
                  title="Mark as read"
                  aria-label="Mark notification as read"
                >
                  <Check size={14} />
                </button>
              )}

              {onDelete && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-transparent text-gray-400 transition-all hover:border-red-100 hover:bg-red-50 hover:text-red-600"
                  title="Delete notification"
                  aria-label="Delete notification"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
