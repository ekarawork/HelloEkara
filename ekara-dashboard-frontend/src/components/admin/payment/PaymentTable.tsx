
"use client";

import { Ellipsis } from "lucide-react";
import { useState } from "react";
import { Poppins } from "next/font/google";

import type {
  Payment,
  PaymentStatus,
} from "@/src/types/admin/payment.types";

import PaymentActionMenu from "@/src/components/admin/payment/PaymentActionMenu";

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

interface PaymentTableProps {
  payments: Payment[];

  onView?: (payment: Payment) => void;

  onEdit?: (payment: Payment) => void;

  onStatusChange?: (
    payment: Payment,
    status: PaymentStatus
  ) => void | Promise<void>;

  onReminderToggle?: (
    payment: Payment
  ) => void | Promise<void>;

  onDelete?: (
    payment: Payment
  ) => void | Promise<void>;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function PaymentTable({
  payments,
  onView,
  onEdit,
  onStatusChange,
  onReminderToggle,
  onDelete,
}: PaymentTableProps) {
  const [openMenu, setOpenMenu] = useState<string | number | null>(
    null
  );

  const [menuAnchor, setMenuAnchor] =
    useState<HTMLButtonElement | null>(null);

  /* =======================================================
     CLIENT NAME
  ======================================================= */

  const getClientName = (payment: Payment): string => {
    return payment.client?.name?.trim() || "Unnamed Client";
  };

  /* =======================================================
     CLIENT INITIALS
  ======================================================= */

  const getInitials = (payment: Payment): string => {
    const name = getClientName(payment);

    const words = name.split(/\s+/).filter(Boolean);

    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }

    return name.slice(0, 2).toUpperCase();
  };

  /* =======================================================
     PAYMENT MONTH
  ======================================================= */

  const getPaymentMonth = (payment: Payment): string => {
    if (!payment.payment_month) {
      return "-";
    }

    const date = new Date(payment.payment_month);

    if (Number.isNaN(date.getTime())) {
      return payment.payment_month;
    }

    return date.toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric",
    });
  };

  /* =======================================================
     DUE DATE
  ======================================================= */

  const getDueDate = (payment: Payment): string => {
    if (!payment.due_date) {
      return "-";
    }

    const date = new Date(payment.due_date);

    if (Number.isNaN(date.getTime())) {
      return payment.due_date;
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  /* =======================================================
     AMOUNT
  ======================================================= */

  const getAmount = (payment: Payment): string => {
    const amount = Number(payment.amount || 0);

    if (Number.isNaN(amount)) {
      return "₹0.00";
    }

    return `₹${amount.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  /* =======================================================
     STATUS LABEL
  ======================================================= */

  const getStatusLabel = (
    status: PaymentStatus
  ): string => {
    switch (status) {
      case "due":
        return "Due";

      case "paid":
        return "Paid";

      case "overdue":
        return "Overdue";

      default:
        return "Unknown";
    }
  };

  /* =======================================================
     STATUS DOT COLOR
  ======================================================= */

  const getStatusDotClass = (
    status: PaymentStatus
  ): string => {
    switch (status) {
      case "due":
        return "bg-amber-500";

      case "paid":
        return "bg-emerald-500";

      case "overdue":
        return "bg-red-500";

      default:
        return "bg-slate-400";
    }
  };

  /* =======================================================
     STATUS TEXT COLOR
  ======================================================= */

  const getStatusTextClass = (
    status: PaymentStatus
  ): string => {
    switch (status) {
      case "due":
        return "text-amber-600";

      case "paid":
        return "text-emerald-600";

      case "overdue":
        return "text-red-600";

      default:
        return "text-slate-500";
    }
  };

  /* =======================================================
     STATUS BADGE
  ======================================================= */

  const getStatusBadgeClass = (
    status: PaymentStatus
  ): string => {
    switch (status) {
      case "due":
        return "border-amber-100 bg-amber-50 text-amber-700";

      case "paid":
        return "border-emerald-100 bg-emerald-50 text-emerald-700";

      case "overdue":
        return "border-red-100 bg-red-50 text-red-600";

      default:
        return "border-slate-200 bg-slate-100 text-slate-500";
    }
  };

  /* =======================================================
     REMINDER COUNT
  ======================================================= */

  const getActiveReminderCount = (
    payment: Payment
  ): number => {
    if (!payment.enable_reminders) {
      return 0;
    }

    return (
      payment.reminders?.filter(
        (reminder) => reminder.enabled
      ).length || 0
    );
  };

  /* =======================================================
     REMINDER LABEL
  ======================================================= */

  const getReminderLabel = (
    payment: Payment
  ): string => {
    if (!payment.enable_reminders) {
      return "Disabled";
    }

    const activeCount = getActiveReminderCount(payment);

    if (activeCount === 0) {
      return "No Active";
    }

    return `${activeCount} ${
      activeCount === 1 ? "Reminder" : "Reminders"
    }`;
  };

  /* =======================================================
     REMINDER DOT COLOR
  ======================================================= */

  const getReminderDotClass = (
    payment: Payment
  ): string => {
    if (!payment.enable_reminders) {
      return "bg-slate-400";
    }

    const activeCount = getActiveReminderCount(payment);

    if (activeCount === 0) {
      return "bg-amber-500";
    }

    return "bg-blue-500";
  };

  /* =======================================================
     REMINDER TEXT COLOR
  ======================================================= */

  const getReminderTextClass = (
    payment: Payment
  ): string => {
    if (!payment.enable_reminders) {
      return "text-slate-500";
    }

    const activeCount = getActiveReminderCount(payment);

    if (activeCount === 0) {
      return "text-amber-600";
    }

    return "text-blue-600";
  };

  /* =======================================================
     REMINDER BADGE
  ======================================================= */

  const getReminderBadgeClass = (
    payment: Payment
  ): string => {
    if (!payment.enable_reminders) {
      return "border-slate-200 bg-slate-50 text-slate-500";
    }

    const activeCount = getActiveReminderCount(payment);

    if (activeCount === 0) {
      return "border-amber-100 bg-amber-50 text-amber-700";
    }

    return "border-blue-100 bg-blue-50 text-blue-700";
  };

  /* =======================================================
     REMINDER ACTION LABEL
  ======================================================= */

  const getReminderActionLabel = (
    payment: Payment
  ): string => {
    if (!payment.enable_reminders) {
      return "Remind";
    }

    return "Mute";
  };

  /* =======================================================
     MENU TOGGLE
  ======================================================= */

  const handleMenuToggle = (
    paymentId: string | number,
    button: HTMLButtonElement
  ) => {
    if (openMenu === paymentId) {
      setOpenMenu(null);
      setMenuAnchor(null);
      return;
    }

    setOpenMenu(paymentId);
    setMenuAnchor(button);
  };

  /* =======================================================
     CLOSE MENU
  ======================================================= */

  const closeMenu = () => {
    setOpenMenu(null);
    setMenuAnchor(null);
  };

  /* =======================================================
     ACTION HANDLERS
  ======================================================= */

  const handleView = (payment: Payment) => {
    closeMenu();
    onView?.(payment);
  };

  const handleEdit = (payment: Payment) => {
    closeMenu();
    onEdit?.(payment);
  };

  const handleStatusChange = (
    payment: Payment,
    status: PaymentStatus
  ) => {
    closeMenu();
    onStatusChange?.(payment, status);
  };

  const handleReminderToggle = (payment: Payment) => {
    closeMenu();
    onReminderToggle?.(payment);
  };

  const handleDelete = (payment: Payment) => {
    closeMenu();
    onDelete?.(payment);
  };

  /* =======================================================
     ACTION MENU RENDER
  ======================================================= */

  const renderActionMenu = (payment: Payment) => {
    const paymentId = payment.uuid || payment.id;

    if (openMenu !== paymentId) {
      return null;
    }

    return (
      <PaymentActionMenu
        payment={payment}
        onView={handleView}
        onEdit={handleEdit}
        onStatusChange={handleStatusChange}
        onReminderToggle={handleReminderToggle}
        onDelete={handleDelete}
        reminderActionLabel={getReminderActionLabel(payment)}
        onClose={closeMenu}
        anchorElement={menuAnchor}
      />
    );
  };

  /* =======================================================
     ACTION BUTTON
  ======================================================= */

  const renderActionButton = (payment: Payment) => {
    const paymentId = payment.uuid || payment.id;
    const clientName = getClientName(payment);

    return (
      <button
        type="button"
        onClick={(event) =>
          handleMenuToggle(
            paymentId,
            event.currentTarget
          )
        }
        aria-label={`Actions for ${clientName}`}
        aria-expanded={openMenu === paymentId}
        className={[
          "flex h-9 w-9 items-center justify-center rounded-xl",
          "border transition-all duration-200",
          openMenu === paymentId
            ? "border-indigo-200 bg-indigo-50 text-[#2E3192] shadow-sm"
            : "border-transparent text-slate-400 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-700",
        ].join(" ")}
      >
        <Ellipsis size={19} strokeWidth={1.8} />
      </button>
    );
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
      className={`${poppins.className} mt-5 w-full`}
    >
      <div
        className="
          group relative w-full overflow-visible
          rounded-2xl border border-slate-200
          bg-white
          shadow-[0_4px_20px_rgba(15,23,42,0.035)]
          transition-all duration-300
          hover:border-indigo-100
          hover:shadow-[0_10px_30px_rgba(46,49,146,0.06)]
        "
      >
        {/* TOP ACCENT */}

        <div
          className="
            absolute left-0 top-0 z-10
            h-[3px] w-full origin-left
            scale-x-0 bg-[#2E3192]
            transition-transform duration-300
            group-hover:scale-x-100
          "
        />

        {/* =====================================================
            DESKTOP TABLE
        ===================================================== */}

        <div className="hidden w-full overflow-x-auto lg:block">
          <table className="w-full min-w-[1050px] border-collapse text-left">

            {/* TABLE HEADER */}

            <thead>
              <tr className="border-b border-indigo-100/70 bg-indigo-50/40">

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Client
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Payment Month
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Amount
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Due Date
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Status
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Reminders
                </th>

                <th className="w-16 px-5 py-4" />

              </tr>
            </thead>

            {/* TABLE BODY */}

            <tbody>
              {payments.map((payment) => {
                const paymentId = payment.uuid || payment.id;
                const clientName = getClientName(payment);

                return (
                  <tr
                    key={paymentId}
                    className="
                      group/row border-b border-slate-100/80
                      transition-colors duration-200
                      last:border-b-0
                      hover:bg-indigo-50/25
                    "
                  >
                    {/* CLIENT */}

                    <td className="px-5 py-4">
                      <div className="flex min-w-0 items-center gap-3">

                        <div
                          className="
                            flex h-10 w-10 shrink-0
                            items-center justify-center
                            rounded-xl border border-indigo-100
                            bg-gradient-to-br from-indigo-50 to-blue-50
                            text-[11px] font-bold text-[#2E3192]
                            shadow-sm
                            transition-transform duration-200
                            group-hover/row:scale-105
                          "
                        >
                          {getInitials(payment)}
                        </div>

                        <div className="min-w-0">
                          <p className="max-w-[180px] truncate text-xs font-semibold text-slate-800">
                            {clientName}
                          </p>

                          <p className="mt-1 max-w-[180px] truncate text-[10px] font-medium text-slate-400">
                            {payment.client?.email ||
                              "No email information"}
                          </p>
                        </div>

                      </div>
                    </td>

                    {/* PAYMENT MONTH */}

                    <td className="px-5 py-4">
                      <span className="whitespace-nowrap text-xs font-medium text-slate-600">
                        {getPaymentMonth(payment)}
                      </span>
                    </td>

                    {/* AMOUNT */}

                    <td className="px-5 py-4">
                      <span className="whitespace-nowrap text-xs font-bold text-slate-800">
                        {getAmount(payment)}
                      </span>
                    </td>

                    {/* DUE DATE */}

                    <td className="px-5 py-4">
                      <span className="whitespace-nowrap text-xs font-medium text-slate-600">
                        {getDueDate(payment)}
                      </span>
                    </td>

                    {/* STATUS */}

                    <td className="px-5 py-4">
                      <span
                        className={`
                          inline-flex items-center gap-2
                          rounded-full border px-2.5 py-1
                          text-[10px] font-semibold
                          ${getStatusBadgeClass(payment.status)}
                        `}
                      >
                        <span
                          className={`
                            h-1.5 w-1.5 shrink-0 rounded-full
                            ${getStatusDotClass(payment.status)}
                          `}
                        />

                        {getStatusLabel(payment.status)}
                      </span>
                    </td>

                    {/* REMINDERS */}

                    <td className="px-5 py-4">
                      <span
                        className={`
                          inline-flex items-center gap-2
                          rounded-full border px-2.5 py-1
                          text-[10px] font-semibold
                          ${getReminderBadgeClass(payment)}
                        `}
                      >
                        <span
                          className={`
                            h-1.5 w-1.5 shrink-0 rounded-full
                            ${getReminderDotClass(payment)}
                          `}
                        />

                        {getReminderLabel(payment)}
                      </span>
                    </td>

                    {/* ACTIONS */}

                    <td className="relative px-5 py-4">
                      <div className="flex justify-end">
                        {renderActionButton(payment)}
                      </div>

                      {renderActionMenu(payment)}
                    </td>
                  </tr>
                );
              })}
            </tbody>

          </table>
        </div>

        {/* =====================================================
            MOBILE / TABLET CARDS
        ===================================================== */}

        <div className="divide-y divide-slate-100 lg:hidden">
          {payments.map((payment) => {
            const paymentId = payment.uuid || payment.id;
            const clientName = getClientName(payment);

            return (
              <div
                key={paymentId}
                className="
                  relative p-4
                  transition-colors duration-200
                  hover:bg-indigo-50/20
                  sm:p-5
                "
              >
                {/* CARD TOP */}

                <div className="flex items-start justify-between gap-3">

                  <div className="flex min-w-0 items-center gap-3">

                    <div
                      className="
                        flex h-11 w-11 shrink-0
                        items-center justify-center
                        rounded-xl border border-indigo-100
                        bg-gradient-to-br from-indigo-50 to-blue-50
                        text-xs font-bold text-[#2E3192]
                        shadow-sm
                      "
                    >
                      {getInitials(payment)}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-800 sm:text-sm">
                        {clientName}
                      </p>

                      <p className="mt-1 max-w-[220px] truncate text-[10px] font-medium text-slate-400 sm:text-xs">
                        {payment.client?.email ||
                          "No email information"}
                      </p>
                    </div>

                  </div>

                  {/* ACTIONS */}

                  <div className="relative shrink-0">
                    {renderActionButton(payment)}
                    {renderActionMenu(payment)}
                  </div>

                </div>

                {/* STATUS + REMINDERS */}

                <div className="mt-4 flex flex-wrap items-center gap-2">

                  <span
                    className={`
                      inline-flex items-center gap-2
                      rounded-full border px-2.5 py-1
                      text-[10px] font-semibold
                      ${getStatusBadgeClass(payment.status)}
                    `}
                  >
                    <span
                      className={`
                        h-1.5 w-1.5 shrink-0 rounded-full
                        ${getStatusDotClass(payment.status)}
                      `}
                    />

                    {getStatusLabel(payment.status)}
                  </span>

                  <span
                    className={`
                      inline-flex items-center gap-2
                      rounded-full border px-2.5 py-1
                      text-[10px] font-semibold
                      ${getReminderBadgeClass(payment)}
                    `}
                  >
                    <span
                      className={`
                        h-1.5 w-1.5 shrink-0 rounded-full
                        ${getReminderDotClass(payment)}
                      `}
                    />

                    {getReminderLabel(payment)}
                  </span>

                </div>

                {/* PAYMENT DETAILS */}

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">

                  {/* PAYMENT MONTH */}

                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Payment Month
                    </p>

                    <p className="mt-2 text-xs font-semibold text-slate-700">
                      {getPaymentMonth(payment)}
                    </p>
                  </div>

                  {/* AMOUNT */}

                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3">
                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-indigo-400">
                      Amount
                    </p>

                    <p className="mt-2 break-words text-xs font-bold text-[#2E3192]">
                      {getAmount(payment)}
                    </p>
                  </div>

                  {/* DUE DATE */}

                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Due Date
                    </p>

                    <p className="mt-2 text-xs font-semibold text-slate-700">
                      {getDueDate(payment)}
                    </p>
                  </div>

                  {/* REMINDER COUNT */}

                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Active Reminders
                    </p>

                    <p
                      className={`
                        mt-2 text-xs font-bold
                        ${getReminderTextClass(payment)}
                      `}
                    >
                      {payment.enable_reminders
                        ? `${getActiveReminderCount(payment)} Active`
                        : "Disabled"}
                    </p>
                  </div>

                </div>

              </div>
            );
          })}
        </div>

        {/* =====================================================
            EMPTY STATE
        ===================================================== */}

        {payments.length === 0 && (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">

            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
              <Ellipsis size={22} />
            </div>

            <p className="text-sm font-semibold text-slate-700">
              No payment data found
            </p>

            <p className="mt-1 max-w-xs text-xs leading-5 text-slate-400">
              Try changing your search or filter.
            </p>

          </div>
        )}

      </div>
    </section>
  );
}
