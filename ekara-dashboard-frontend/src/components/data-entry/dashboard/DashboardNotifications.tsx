
"use client";

import {
  Bell,
  BellRing,
  CheckCheck,
  ChevronRight,
} from "lucide-react";

/* =========================================================
   PROPS
========================================================= */

interface DashboardNotificationsProps {
  notifications?: {
    id: string | number;
    title: string;
    message: string;
    created_at: string;
    is_read: boolean;
  }[];

  isLoading?: boolean;

  onViewAll?: () => void;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function DashboardNotifications({
  notifications = [],
  isLoading = false,
  onViewAll,
}: DashboardNotificationsProps) {
  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return (
      <section className="w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
        <div className="mb-5 flex items-center justify-between">
          <div className="h-5 w-36 animate-pulse rounded bg-zinc-200" />
          <div className="h-8 w-20 animate-pulse rounded-lg bg-zinc-200" />
        </div>

        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex gap-3 animate-pulse"
            >
              <div className="h-10 w-10 shrink-0 rounded-xl bg-zinc-200" />

              <div className="flex-1 space-y-2">
                <div className="h-4 w-36 rounded bg-zinc-200" />
                <div className="h-3 w-full rounded bg-zinc-200" />
                <div className="h-3 w-24 rounded bg-zinc-200" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  /* =======================================================
     FORMAT DATE
  ======================================================= */

  const formatDate = (date: string): string => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className="w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)]">

      {/* Header */}

      <div className="mb-5 flex items-center justify-between gap-3">

        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A]">
            <Bell size={20} strokeWidth={1.8} />
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900">
              Notifications
            </h3>

            <p className="text-xs text-slate-500">
              Your latest updates
            </p>
          </div>
        </div>

        {notifications.length > 0 && onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#1E3A8A] transition-colors hover:text-blue-700"
          >
            View all
            <ChevronRight size={16} />
          </button>
        )}

      </div>

      {/* Notification List */}

      {notifications.length > 0 ? (
        <div className="divide-y divide-slate-100">

          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`flex gap-3 py-4 first:pt-0 last:pb-0 ${
                !notification.is_read ? "bg-blue-50/40" : ""
              }`}
            >

              {/* Icon */}

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A]">
                <BellRing size={18} strokeWidth={1.8} />
              </div>

              {/* Content */}

              <div className="min-w-0 flex-1">

                <div className="flex items-start justify-between gap-2">

                  <h4 className="text-sm font-semibold text-slate-800">
                    {notification.title}
                  </h4>

                  {!notification.is_read && (
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                  )}

                </div>

                <p className="mt-1 text-sm leading-5 text-slate-500">
                  {notification.message}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  {formatDate(notification.created_at)}
                </p>

              </div>

            </div>
          ))}

        </div>
      ) : (

        /* Empty State */

        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-5 py-10 text-center">

          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <CheckCheck size={23} strokeWidth={1.7} />
          </div>

          <h4 className="text-sm font-semibold text-slate-800">
            No notifications yet
          </h4>

          <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
            You&apos;re all caught up. New updates and notifications will appear here.
          </p>

        </div>

      )}

    </section>
  );
}
