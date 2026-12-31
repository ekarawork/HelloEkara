"use client";

import { useMemo, useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Filter,
  RotateCcw,
  Check,
  CalendarDays,
  FileText,
  Clapperboard,
  Images,
  BookOpen,
  Users,
  UserRound,
  Globe,
  ListChecks,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  SocialCalendarPlatform,
  SocialCalendarStatus,
  SocialCalendarContentType,
} from "@/src/types/admin/socialCalendar.types";

import type {
  SocialCalendarLivePlatform,
  SocialCalendarLiveStatus,
} from "@/src/types/admin/socialCalendarLive.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

export interface SocialCalendarClientOption {
  id: number;
  uuid: string;
  name: string;
}

export interface SocialCalendarEmployeeOption {
  id: number;
  uuid?: string;
  first_name: string;
  last_name: string;
  email?: string;
}

interface SocialCalendarFiltersProps {
  clients: SocialCalendarClientOption[];
  employees: SocialCalendarEmployeeOption[];

  currentDate: Date;
  onDateChange: (date: Date) => void;

  clientId: string;
  employeeId: string;

  platform: SocialCalendarPlatform | SocialCalendarLivePlatform | "";
  status: SocialCalendarStatus | SocialCalendarLiveStatus | "";
  contentType: SocialCalendarContentType | "";

  onClientChange: (value: string) => void;
  onEmployeeChange: (value: string) => void;

  onPlatformChange: (
    value: SocialCalendarPlatform | SocialCalendarLivePlatform | ""
  ) => void;

  onStatusChange: (
    value: SocialCalendarStatus | SocialCalendarLiveStatus | ""
  ) => void;

  onContentTypeChange: (
    value: SocialCalendarContentType | ""
  ) => void;

  onReset: () => void;
  shootStatus: ShootScheduleFilterStatus;

onShootStatusChange: (
  value: ShootScheduleFilterStatus
) => void;
}

type DropdownName =
  | "client"
  | "employee"
  | "platform"
  | "status"
  | "contentType"
  | "shootStatus"
  | null;

/* =========================================================
   OPTIONS
========================================================= */

const PLATFORM_OPTIONS = [
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "youtube", label: "YouTube" },
  { value: "meta", label: "Meta" },
  { value: "google", label: "Google" },
];

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "approved", label: "Approved" },
  { value: "scheduled", label: "Scheduled" },
  { value: "published", label: "Published" },
  { value: "planned", label: "Planned" },
  { value: "live", label: "Live" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "Overdue", label: "Overdue" },
];

const CONTENT_TYPE_OPTIONS = [
  { value: "post", label: "Post" },
  { value: "reel", label: "Reel" },
  { value: "carousel", label: "Carousel" },
  { value: "story", label: "Story" },
];

/* =========================================================
   SHOOT SCHEDULE STATUS OPTIONS
========================================================= */

export type ShootScheduleFilterStatus =
  | "pending"
  | "confirmed"
  | "delayed"
  | "completed"
  | "cancelled"
  | "";

const SHOOT_STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "delayed", label: "Delayed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];
/* =========================================================
   HELPERS
========================================================= */

const isSameDate = (
  firstDate: Date,
  secondDate: Date
): boolean => {
  return (
    firstDate.getFullYear() === secondDate.getFullYear() &&
    firstDate.getMonth() === secondDate.getMonth() &&
    firstDate.getDate() === secondDate.getDate()
  );
};

const getEmployeeName = (
  employee: SocialCalendarEmployeeOption
): string => {
  return `${employee.first_name || ""} ${employee.last_name || ""}`.trim();
};

/* =========================================================
   COMPONENT
========================================================= */

const SocialCalendarFilters = ({
  clients,
  employees,
  currentDate,
  onDateChange,
  clientId,
  employeeId,
  platform,
  status,
  contentType,
  onClientChange,
  onEmployeeChange,
  onPlatformChange,
  onStatusChange,
  onContentTypeChange,
  onReset,
  shootStatus,
onShootStatusChange,
}: SocialCalendarFiltersProps) => {
  const today = new Date();

  const [openDropdown, setOpenDropdown] =
    useState<DropdownName>(null);

  /* =======================================================
     ACTIVE FILTERS
  ======================================================= */

const hasActiveFilters =
  Boolean(clientId) ||
  Boolean(employeeId) ||
  Boolean(platform) ||
  Boolean(status) ||
  Boolean(contentType) ||
  Boolean(shootStatus);

  /* =======================================================
     CALENDAR DAYS
  ======================================================= */

  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const firstDayWeekIndex = firstDayOfMonth.getDay();

    const totalDaysInMonth = new Date(
      year,
      month + 1,
      0
    ).getDate();

    const previousMonthLastDate = new Date(
      year,
      month,
      0
    ).getDate();

    const days: {
      date: Date;
      isCurrentMonth: boolean;
    }[] = [];

    /* PREVIOUS MONTH */

    for (
      let index = firstDayWeekIndex - 1;
      index >= 0;
      index--
    ) {
      days.push({
        date: new Date(
          year,
          month - 1,
          previousMonthLastDate - index
        ),
        isCurrentMonth: false,
      });
    }

    /* CURRENT MONTH */

    for (
      let day = 1;
      day <= totalDaysInMonth;
      day++
    ) {
      days.push({
        date: new Date(year, month, day),
        isCurrentMonth: true,
      });
    }

    /* NEXT MONTH */

    let nextMonthDay = 1;

    while (days.length < 42) {
      days.push({
        date: new Date(
          year,
          month + 1,
          nextMonthDay
        ),
        isCurrentMonth: false,
      });

      nextMonthDay++;
    }

    return days;
  }, [currentDate]);

  /* =======================================================
     MONTH LABEL
  ======================================================= */

  const monthLabel = currentDate.toLocaleDateString(
    "en-IN",
    {
      month: "long",
      year: "numeric",
    }
  );

  /* =======================================================
     MONTH NAVIGATION
  ======================================================= */

  const handlePreviousMonth = () => {
    onDateChange(
      new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - 1,
        1
      )
    );
  };

  const handleNextMonth = () => {
    onDateChange(
      new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1,
        1
      )
    );
  };

  /* =======================================================
     DATE CLICK
  ======================================================= */

  const handleDateClick = (date: Date) => {
    onDateChange(
      new Date(
        date.getFullYear(),
        date.getMonth(),
        1
      )
    );
  };

  /* =======================================================
     DROPDOWN HANDLERS
  ======================================================= */

  const toggleDropdown = (dropdown: DropdownName) => {
    setOpenDropdown((previous) =>
      previous === dropdown ? null : dropdown
    );
  };

  const closeDropdown = () => {
    setOpenDropdown(null);
  };

  const handleReset = () => {
    closeDropdown();
    onReset();
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <aside
      className={`${poppins.className} task-scroll relative h-full min-h-0 w-full overflow-y-auto overscroll-contain rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.045)]`}
    >
      {/* TOP ACCENT */}

      <div className="h-[3px] w-full rounded-t-2xl bg-gradient-to-r from-[#2E3192] via-indigo-400 to-blue-300" />

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
              <Filter size={18} strokeWidth={1.8} />
            </div>

            <div className="min-w-0">
              <h3 className="text-xs font-bold tracking-tight text-slate-900 sm:text-sm">
                Calendar Filters
              </h3>

              <p className="mt-0.5 text-[9px] leading-relaxed text-slate-400 sm:text-[10px]">
                Manage posts and live activities.
              </p>
            </div>
          </div>

          {/* RESET BUTTON */}

          <button
            type="button"
            onClick={handleReset}
            disabled={!hasActiveFilters}
            aria-label="Reset all filters"
            title="Reset all filters"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 shadow-sm transition-all duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw size={15} strokeWidth={1.8} />
          </button>
        </div>

        {/* ACTIVE FILTER INDICATOR */}

        {hasActiveFilters && (
          <div className="mt-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />

            <p className="text-[9px] font-semibold text-[#2E3192]">
              Active filters applied
            </p>
          </div>
        )}
      </div>

      {/* =================================================
          MINI CALENDAR
      ================================================= */}

      <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
        {/* CALENDAR HEADING */}

        <div className="mb-3 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
            <CalendarDays size={14} />
          </div>

          <div>
            <h4 className="text-[10px] font-bold text-slate-800">
              Calendar
            </h4>

            <p className="text-[8px] text-slate-400">
              Navigate by month
            </p>
          </div>
        </div>

        {/* MONTH NAVIGATION */}

        <div className="mb-3 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-2.5 py-2">
          <button
            type="button"
            onClick={handlePreviousMonth}
            aria-label="Previous month"
            title="Previous month"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192] active:scale-95"
          >
            <ChevronLeft size={15} />
          </button>

          <h4 className="text-[11px] font-bold text-slate-800">
            {monthLabel}
          </h4>

          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next month"
            title="Next month"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192] active:scale-95"
          >
            <ChevronRight size={15} />
          </button>
        </div>

        {/* WEEK DAYS */}

        <div className="mb-1 grid grid-cols-7 gap-1">
          {[
            "Su",
            "Mo",
            "Tu",
            "We",
            "Th",
            "Fr",
            "Sa",
          ].map((day) => (
            <div
              key={day}
              className="flex h-7 items-center justify-center text-[9px] font-bold uppercase text-slate-400"
            >
              {day}
            </div>
          ))}
        </div>

        {/* DATE GRID */}

        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map(
            ({ date, isCurrentMonth }, index) => {
              const isToday = isSameDate(date, today);

              const isSelectedMonth =
                date.getFullYear() === currentDate.getFullYear() &&
                date.getMonth() === currentDate.getMonth();

              return (
                <button
                  type="button"
                  key={`${date.toISOString()}-${index}`}
                  onClick={() => handleDateClick(date)}
                  aria-label={`Go to ${date.toLocaleDateString(
                    "en-IN",
                    {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    }
                  )}`}
                  title={`Go to ${date.toLocaleDateString(
                    "en-IN",
                    {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    }
                  )}`}
                  className="group flex h-8 items-center justify-center rounded-lg transition-all duration-150"
                >
                  <span
                    className={[
                      "flex h-7 w-7 items-center justify-center rounded-lg text-[9px] font-medium transition-all duration-150",

                      !isCurrentMonth
                        ? "text-slate-300"
                        : "text-slate-600",

                      isSelectedMonth && isCurrentMonth
                        ? "font-bold text-[#2E3192]"
                        : "",

                      isToday
                        ? "bg-[#2E3192] font-bold text-white shadow-[0_3px_8px_rgba(46,49,146,0.22)]"
                        : "",

                      !isToday
                        ? "group-hover:bg-indigo-50 group-hover:text-[#2E3192]"
                        : "",
                    ].join(" ")}
                  >
                    {date.getDate()}
                  </span>
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* =================================================
          FILTER OPTIONS
      ================================================= */}

      <div className="space-y-4 px-4 py-4 sm:px-5">
        {/* SECTION HEADING */}

        <div className="flex items-center gap-2">
          <div className="h-1.5 w-1.5 rounded-full bg-[#2E3192]" />

          <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-700">
            Filter Options
          </h4>
        </div>

        {/* CLIENT */}

        <CustomFilterSelect
          label="Client"
          placeholder="All Clients"
          value={clientId}
          options={clients.map((client) => ({
            value: String(client.id),
            label: client.name,
          }))}
          icon={Users}
          isOpen={openDropdown === "client"}
          onToggle={() => toggleDropdown("client")}
          onClose={closeDropdown}
          onChange={onClientChange}
        />

        {/* EMPLOYEE */}

        <CustomFilterSelect
          label="Employee"
          placeholder="All Employees"
          value={employeeId}
          options={employees.map((employee) => ({
            value: String(employee.id),
            label: getEmployeeName(employee),
          }))}
          icon={UserRound}
          isOpen={openDropdown === "employee"}
          onToggle={() => toggleDropdown("employee")}
          onClose={closeDropdown}
          onChange={onEmployeeChange}
        />

        {/* PLATFORM */}

        <CustomFilterSelect
          label="Platform"
          placeholder="All Platforms"
          value={platform}
          options={PLATFORM_OPTIONS}
          icon={Globe}
          isOpen={openDropdown === "platform"}
          onToggle={() => toggleDropdown("platform")}
          onClose={closeDropdown}
          onChange={(value) =>
            onPlatformChange(
              value as SocialCalendarPlatform | SocialCalendarLivePlatform | ""
            )
          }
        />

        {/* STATUS */}

        <CustomFilterSelect
          label="Status"
          placeholder="All Status"
          value={status}
          options={STATUS_OPTIONS}
          icon={ListChecks}
          isOpen={openDropdown === "status"}
          onToggle={() => toggleDropdown("status")}
          onClose={closeDropdown}
          onChange={(value) =>
            onStatusChange(
              value as SocialCalendarStatus | SocialCalendarLiveStatus | ""
            )
          }
        />

        {/* CONTENT TYPE */}

        <CustomFilterSelect
          label="Content Type"
          placeholder="All Content Types"
          value={contentType}
          options={CONTENT_TYPE_OPTIONS}
          icon={FileText}
          isOpen={openDropdown === "contentType"}
          onToggle={() => toggleDropdown("contentType")}
          onClose={closeDropdown}
          onChange={(value) =>
            onContentTypeChange(
              value as SocialCalendarContentType | ""
            )
          }
        />

        {/* SHOOT SCHEDULE STATUS */}

        <CustomFilterSelect
          label="Shoot Schedule Status"
          placeholder="All Shoot Statuses"
          value={shootStatus}
          options={SHOOT_STATUS_OPTIONS}
          icon={Clapperboard}
          isOpen={openDropdown === "shootStatus"}
          onToggle={() => toggleDropdown("shootStatus")}
          onClose={closeDropdown}
          onChange={(value) =>
            onShootStatusChange(value as ShootScheduleFilterStatus)
          }
        />

        {/* CONTENT TYPE LEGEND */}

        <div className="border-t border-slate-100 pt-4">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
              <FileText size={13} />
            </div>

            <div>
              <h4 className="text-[10px] font-bold text-slate-800">
                Content Types
              </h4>

              <p className="text-[8px] text-slate-400">
                Social post categories
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <ContentTypeLegend
              type="post"
              label="Post"
            />

            <ContentTypeLegend
              type="reel"
              label="Reel"
            />

            <ContentTypeLegend
              type="carousel"
              label="Carousel"
            />

            <ContentTypeLegend
              type="story"
              label="Story"
            />
          </div>
        </div>

        {/* LIVE STATUS LEGEND */}

        <div className="border-t border-slate-100 pt-4">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
              <ListChecks size={13} />
            </div>

            <div>
              <h4 className="text-[10px] font-bold text-slate-800">
                Live Statuses
              </h4>

              <p className="text-[8px] text-slate-400">
                Social live activity status
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <LiveStatusLegend
              status="planned"
              label="Planned"
            />

            <LiveStatusLegend
              status="live"
              label="Live"
            />

            <LiveStatusLegend
              status="completed"
              label="Completed"
            />

            <LiveStatusLegend
              status="cancelled"
              label="Cancelled"
            />
          </div>
        </div>

        {/* SHOOT SCHEDULE STATUS LEGEND */}

        <div className="border-t border-slate-100 pt-4">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
              <Clapperboard size={14} />
            </div>

            <div>
              <h4 className="text-[10px] font-bold text-slate-800">
                Shoot Schedule Statuses
              </h4>

              <p className="text-[8px] text-slate-400">
                Shoot scheduling activity status
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <ShootStatusLegend status="pending" label="Pending" />

            <ShootStatusLegend status="confirmed" label="Confirmed" />

            <ShootStatusLegend status="delayed" label="Delayed" />

            <ShootStatusLegend status="completed" label="Completed" />

            <ShootStatusLegend status="cancelled" label="Cancelled" />
          </div>
        </div>

      </div>
    </aside>
  );
};

/* =========================================================
   CUSTOM FILTER SELECT
========================================================= */

interface CustomFilterSelectProps {
  label: string;
  value: string;
  placeholder: string;
  options: {
    label: string;
    value: string;
  }[];
  icon: React.ElementType;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onChange: (value: string) => void;
}

function CustomFilterSelect({
  label,
  value,
  placeholder,
  options,
  icon: Icon,
  isOpen,
  onToggle,
  onClose,
  onChange,
}: CustomFilterSelectProps) {
  const selectedOption = options.find(
    (option) => option.value === value
  );

  return (
    <div className="relative min-w-0">
      {/* LABEL */}

      <label className="block text-[10px] font-semibold text-slate-600">
        {label}
      </label>

      <div className="relative mt-1.5">
        {/* DROPDOWN TRIGGER */}

        <button
          type="button"
          onClick={onToggle}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={`flex h-11 w-full items-center justify-between gap-3 rounded-xl border bg-slate-50/50 px-3.5 text-left text-[11px] font-semibold outline-none transition-all duration-200 sm:text-xs ${
            isOpen
              ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
              : "border-slate-200 hover:border-indigo-200"
          }`}
        >
          <span className="flex min-w-0 flex-1 items-center gap-2.5">
            <Icon
              size={15}
              className={`shrink-0 ${
                selectedOption
                  ? "text-[#2E3192]"
                  : "text-slate-400"
              }`}
            />

            <span
              className={`min-w-0 truncate ${
                selectedOption
                  ? "text-slate-700"
                  : "text-slate-400"
              }`}
            >
              {selectedOption?.label || placeholder}
            </span>
          </span>

          <ChevronDown
            size={17}
            strokeWidth={1.8}
            className={`shrink-0 text-slate-400 transition-all duration-200 ${
              isOpen
                ? "rotate-180 text-[#2E3192]"
                : ""
            }`}
          />
        </button>

        {/* DROPDOWN OPTIONS */}

        {isOpen && (
          <>
            {/* OUTSIDE CLICK OVERLAY */}

            <button
              type="button"
              tabIndex={-1}
              aria-label="Close dropdown"
              onClick={onClose}
              className="fixed inset-0 z-[30] cursor-default"
            />

            {/* OPTIONS PANEL */}

            <div
              role="listbox"
              aria-label={`${label} options`}
              className="absolute left-0 top-[calc(100%+10px)] z-[110] max-h-[260px] w-full min-w-[220px] overflow-y-auto rounded-[18px] border border-slate-200/90 bg-white p-2 shadow-[0_18px_45px_rgba(15,23,42,0.15)] ring-1 ring-black/[0.02]"
            >
              {/* ALL OPTION */}

              <button
                type="button"
                role="option"
                aria-selected={!value}
                onClick={() => {
                  onChange("");
                  onClose();
                }}
                className={`flex min-h-[46px] w-full items-center gap-3 rounded-xl px-3.5 text-left text-[11px] font-semibold transition-all duration-150 sm:text-xs ${
                  !value
                    ? "bg-indigo-50/80 text-[#2E3192]"
                    : "text-slate-700 hover:bg-slate-50 hover:text-[#2E3192]"
                }`}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                  {!value && (
                    <Check
                      size={17}
                      strokeWidth={2.8}
                      className="text-[#2E3192]"
                    />
                  )}
                </span>

                <span className="min-w-0 flex-1 truncate">
                  {placeholder}
                </span>
              </button>

              {/* OPTION LIST */}

              {options.map((option) => {
                const isSelected =
                  option.value === value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(option.value);
                      onClose();
                    }}
                    className={`flex min-h-[46px] w-full items-center gap-3 rounded-xl px-3.5 text-left text-[11px] font-semibold transition-all duration-150 sm:text-xs ${
                      isSelected
                        ? "bg-indigo-50/80 text-[#2E3192]"
                        : "text-slate-700 hover:bg-slate-50 hover:text-[#2E3192]"
                    }`}
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                      {isSelected && (
                        <Check
                          size={17}
                          strokeWidth={2.8}
                          className="text-[#2E3192]"
                        />
                      )}
                    </span>

                    <span className="min-w-0 flex-1 truncate">
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   CONTENT TYPE LEGEND
========================================================= */

interface ContentTypeLegendProps {
  type: SocialCalendarContentType;
  label: string;
}

function ContentTypeLegend({
  type,
  label,
}: ContentTypeLegendProps) {
  const legendConfig: Record<
    SocialCalendarContentType,
    {
      dot: string;
      background: string;
      icon: typeof FileText;
    }
  > = {
    post: {
      dot: "bg-[#7C83F5]",
      background: "bg-indigo-50/70",
      icon: FileText,
    },

    reel: {
      dot: "bg-[#9254DE]",
      background: "bg-purple-50/70",
      icon: Clapperboard,
    },

    carousel: {
      dot: "bg-[#16B5A5]",
      background: "bg-teal-50/70",
      icon: Images,
    },

    story: {
      dot: "bg-[#F2A51A]",
      background: "bg-amber-50/70",
      icon: BookOpen,
    },
  };

  const config = legendConfig[type];
  const TypeIcon = config.icon;

  return (
    <div
      className={`flex min-w-0 items-center gap-2 rounded-xl border border-slate-100 px-2.5 py-2 ${config.background}`}
    >
      <span
        className={`h-2 w-2 shrink-0 rounded-full ${config.dot}`}
      />

      <span className="truncate text-[9px] font-semibold text-slate-600">
        {label}
      </span>

      <TypeIcon
        size={12}
        className="ml-auto shrink-0 text-slate-400"
      />
    </div>
  );
}

/* =========================================================
   LIVE STATUS LEGEND
========================================================= */

interface LiveStatusLegendProps {
  status: Exclude<SocialCalendarLiveStatus, "Overdue">;
  label: string;
}

function LiveStatusLegend({
  status,
  label,
}: LiveStatusLegendProps) {
  const legendConfig: Record<
    Exclude<SocialCalendarLiveStatus, "Overdue">,
    {
      dot: string;
      background: string;
    }
  > = {
    planned: {
      dot: "bg-[#7C83F5]",
      background: "bg-indigo-50/70",
    },

    live: {
      dot: "bg-[#16B5A5]",
      background: "bg-teal-50/70",
    },

    completed: {
      dot: "bg-[#22A06B]",
      background: "bg-emerald-50/70",
    },

    cancelled: {
      dot: "bg-[#94A3B8]",
      background: "bg-slate-50",
    },
  };

  const config = legendConfig[status];

  return (
    <div
      className={`flex min-w-0 items-center gap-2 rounded-xl border border-slate-100 px-2.5 py-2 ${config.background}`}
    >
      <span
        className={`h-2 w-2 shrink-0 rounded-full ${config.dot}`}
      />

      <span className="truncate text-[9px] font-semibold text-slate-600">
        {label}
      </span>
    </div>
  );
}

/* =========================================================
   SHOOT SCHEDULE STATUS LEGEND
========================================================= */

interface ShootStatusLegendProps {
  status: Exclude<ShootScheduleFilterStatus, "">;
  label: string;
}

function ShootStatusLegend({
  status,
  label,
}: ShootStatusLegendProps) {
  const legendConfig: Record<
    Exclude<ShootScheduleFilterStatus, "">,
    {
      dot: string;
      background: string;
      border: string;
      text: string;
    }
  > = {
    pending: {
      dot: "bg-amber-500",
      background: "bg-amber-50",
      border: "border-amber-100",
      text: "text-amber-700",
    },

    confirmed: {
      dot: "bg-blue-500",
      background: "bg-blue-50",
      border: "border-blue-100",
      text: "text-blue-700",
    },

    delayed: {
      dot: "bg-orange-500",
      background: "bg-orange-50",
      border: "border-orange-100",
      text: "text-orange-700",
    },

    completed: {
      dot: "bg-emerald-500",
      background: "bg-emerald-50",
      border: "border-emerald-100",
      text: "text-emerald-700",
    },

    cancelled: {
      dot: "bg-slate-400",
      background: "bg-slate-50",
      border: "border-slate-200",
      text: "text-slate-600",
    },
  };

  const config = legendConfig[status];

  return (
    <div
      className={`
        flex min-w-0 items-center gap-2
        rounded-xl border px-2.5 py-2
        ${config.background}
        ${config.border}
      `}
    >
      <span
        className={`h-2 w-2 shrink-0 rounded-full ${config.dot}`}
      />

      <span
        className={`truncate text-[9px] font-semibold ${config.text}`}
      >
        {label}
      </span>
    </div>
  );
}

export default SocialCalendarFilters;