
"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  CalendarRange,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
} from "lucide-react";
import { Poppins } from "next/font/google";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export type AttendanceRangeType = "DAY" | "MONTH" | "YEAR" | "CUSTOM";

interface AttendancePeriodPickerProps {
  rangeType: AttendanceRangeType;
  selectedDate: string;
  selectedYear: string;
  customStartDate: string;
  customEndDate: string;
  today: Date;
  onSelectedDateChange: (value: string) => void;
  onSelectedYearChange: (value: string) => void;
  onCustomStartDateChange: (value: string) => void;
  onCustomEndDateChange: (value: string) => void;
}

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

const pad = (value: number) => String(value).padStart(2, "0");

const formatDate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const parseDate = (value: string): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);

  return date.getFullYear() === year &&
    date.getMonth() === month &&
    date.getDate() === day
    ? date
    : null;
};

const displayDate = (value: string) => {
  const date = parseDate(value);
  return date
    ? date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Select date";
};

const fieldClass =
  "flex h-11 w-full items-center gap-3 rounded-xl border bg-slate-200/70 px-3.5 text-left text-[11px] font-semibold outline-none transition-all duration-200 hover:border-indigo-400 sm:text-xs";

const activeFieldClass =
  "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10";

const normalFieldClass = "border-slate-300";

const labelClass =
  "block text-[10px] font-bold text-slate-800 sm:text-[11px]";

function PickerPopup({
  label,
  onClose,
  children,
  width = "max-w-[340px]",
}: {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
  width?: string;
}) {
  return (
    <>
      <button
        type="button"
        tabIndex={-1}
        aria-label={`Close ${label}`}
        onClick={onClose}
        className="fixed inset-0 z-[120] cursor-default"
      />
      <div
        role="dialog"
        aria-label={label}
        className={`absolute left-0 top-[calc(100%+9px)] z-[9999] w-full min-w-[280px] ${width} rounded-[18px] border border-slate-300 bg-white p-4 shadow-[0_20px_55px_rgba(15,23,42,0.2)]`}
      >
        {children}
      </div>
    </>
  );
}

function PopupHeader({
  title,
  subtitle,
  onPrevious,
  onNext,
}: {
  title: string;
  subtitle: string;
  onPrevious: () => void;
  onNext: () => void;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="truncate text-sm font-bold tracking-tight text-slate-900">
          {title}
        </p>
        <p className="mt-0.5 text-[9px] font-semibold text-slate-500">
          {subtitle}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={onPrevious}
          aria-label="Previous"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-slate-100 text-slate-600 transition-all hover:border-indigo-300 hover:bg-indigo-100 hover:text-[#2E3192]"
        >
          <ChevronLeft size={17} />
        </button>
        <button
          type="button"
          onClick={onNext}
          aria-label="Next"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-slate-100 text-slate-600 transition-all hover:border-indigo-300 hover:bg-indigo-100 hover:text-[#2E3192]"
        >
          <ChevronRight size={17} />
        </button>
      </div>
    </div>
  );
}

function DatePickerField({
  label,
  value,
  onChange,
  min,
  max,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
}) {
  const today = new Date();
  const selectedDate = parseDate(value);

  const [isOpen, setIsOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const initial = selectedDate || today;
    return new Date(initial.getFullYear(), initial.getMonth(), 1);
  });

  useEffect(() => {
    if (selectedDate) {
      setVisibleMonth(
        new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
      );
    }
  }, [value]);

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const monthLabel = visibleMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: totalDays }, (_, index) => index + 1),
  ];

  const selectDate = (day: number) => {
    const nextValue = formatDate(new Date(year, month, day));
    if (min && nextValue < min) return;
    if (max && nextValue > max) return;

    onChange(nextValue);
    setIsOpen(false);
  };

  const isToday = (day: number) =>
    today.getFullYear() === year &&
    today.getMonth() === month &&
    today.getDate() === day;

  const isSelected = (day: number) =>
    selectedDate?.getFullYear() === year &&
    selectedDate?.getMonth() === month &&
    selectedDate?.getDate() === day;

  return (
    <div className={`${poppins.className} relative min-w-0`}>
      <label className={labelClass}>{label}</label>

      <div className="relative mt-1.5">
        <button
          type="button"
          onClick={() => setIsOpen((previous) => !previous)}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className={`${fieldClass} ${
            isOpen ? activeFieldClass : normalFieldClass
          }`}
        >
          <CalendarDays
            size={16}
            className={`shrink-0 ${
              isOpen ? "text-[#2E3192]" : "text-slate-600"
            }`}
          />
          <span className={`min-w-0 flex-1 truncate ${
            selectedDate ? "text-slate-800" : "text-slate-500"
          }`}>
            {displayDate(value)}
          </span>
          <ChevronDown
            size={17}
            className={`shrink-0 text-slate-600 transition-transform ${
              isOpen ? "rotate-180 text-[#2E3192]" : ""
            }`}
          />
        </button>

        {isOpen && (
          <PickerPopup label={`Choose ${label}`} onClose={() => setIsOpen(false)}>
            <PopupHeader
              title={monthLabel}
              subtitle="Select a date"
              onPrevious={() =>
                setVisibleMonth(new Date(year, month - 1, 1))
              }
              onNext={() =>
                setVisibleMonth(new Date(year, month + 1, 1))
              }
            />

            <div className="mb-2 grid grid-cols-7 gap-1">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                <div
                  key={day}
                  className="flex h-8 items-center justify-center text-[10px] font-bold text-slate-500"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {cells.map((day, index) => {
                if (day === null) {
                  return <div key={`empty-${index}`} className="h-9" />;
                }

                const dateValue = formatDate(new Date(year, month, day));
                const selected = isSelected(day);
                const currentDay = isToday(day);
                const disabled =
                  (!!min && dateValue < min) ||
                  (!!max && dateValue > max);

                return (
                  <button
                    key={day}
                    type="button"
                    disabled={disabled}
                    onClick={() => selectDate(day)}
                    aria-pressed={selected}
                    className={`relative flex h-9 items-center justify-center rounded-lg text-[11px] font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-25 ${
                      selected
                        ? "bg-[#2E3192] text-white shadow-[0_3px_8px_rgba(46,49,146,0.3)]"
                        : currentDay
                          ? "border border-indigo-300 bg-indigo-100 text-[#2E3192] hover:bg-indigo-200"
                          : "text-slate-800 hover:bg-indigo-100 hover:text-[#2E3192]"
                    }`}
                  >
                    {day}
                    {currentDay && !selected && (
                      <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[#2E3192]" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3">
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setIsOpen(false);
                }}
                className="rounded-lg px-2 py-1.5 text-[10px] font-bold text-slate-600 transition-colors hover:bg-slate-100 hover:text-red-600"
              >
                Clear
              </button>

              <button
                type="button"
                onClick={() => {
                  const todayValue = formatDate(today);
                  if ((!min || todayValue >= min) && (!max || todayValue <= max)) {
                    onChange(todayValue);
                  }
                  setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1));
                  setIsOpen(false);
                }}
                className="rounded-lg bg-indigo-100 px-3 py-1.5 text-[10px] font-bold text-[#2E3192] transition-colors hover:bg-indigo-200"
              >
                Today
              </button>
            </div>
          </PickerPopup>
        )}
      </div>
    </div>
  );
}

function MonthPickerField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedYear = Number(value.slice(0, 4)) || new Date().getFullYear();
  const selectedMonth = Number(value.slice(5, 7)) - 1;
  const [visibleYear, setVisibleYear] = useState(selectedYear);

  useEffect(() => {
    setVisibleYear(selectedYear);
  }, [value]);

  const displayValue = /^\d{4}-\d{2}$/.test(value)
    ? new Date(selectedYear, selectedMonth, 1).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "Select month";

  return (
    <div className={`${poppins.className} relative min-w-0`}>
      <label className={labelClass}>Select Month</label>

      <div className="relative mt-1.5">
        <button
          type="button"
          onClick={() => setIsOpen((previous) => !previous)}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className={`${fieldClass} ${
            isOpen ? activeFieldClass : normalFieldClass
          }`}
        >
          <CalendarRange
            size={16}
            className={isOpen ? "text-[#2E3192]" : "text-slate-600"}
          />
          <span className="min-w-0 flex-1 truncate text-slate-800">
            {displayValue}
          </span>
          <ChevronDown
            size={17}
            className={`text-slate-600 transition-transform ${
              isOpen ? "rotate-180 text-[#2E3192]" : ""
            }`}
          />
        </button>

        {isOpen && (
          <PickerPopup
            label="Choose month"
            onClose={() => setIsOpen(false)}
          >
            <PopupHeader
              title={String(visibleYear)}
              subtitle="Select a month"
              onPrevious={() => setVisibleYear((year) => year - 1)}
              onNext={() => setVisibleYear((year) => year + 1)}
            />

            <div className="grid grid-cols-3 gap-2">
              {MONTHS.map((month, index) => {
                const selected =
                  visibleYear === selectedYear && index === selectedMonth;

                return (
                  <button
                    key={month}
                    type="button"
                    onClick={() => {
                      onChange(`${visibleYear}-${pad(index + 1)}-01`);
                      setIsOpen(false);
                    }}
                    className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[10px] font-semibold transition-all ${
                      selected
                        ? "border-[#2E3192] bg-indigo-100 text-[#252875] shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-[#2E3192]"
                    }`}
                  >
                    {selected && <Check size={13} />}
                    <span>{month.slice(0, 3)}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex justify-end border-t border-slate-200 pt-3">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg bg-indigo-100 px-3 py-1.5 text-[10px] font-bold text-[#2E3192] hover:bg-indigo-200"
              >
                Close
              </button>
            </div>
          </PickerPopup>
        )}
      </div>
    </div>
  );
}

function YearPickerField({
  value,
  onChange,
  today,
}: {
  value: string;
  onChange: (value: string) => void;
  today: Date;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const years = Array.from(
    { length: 10 },
    (_, index) => today.getFullYear() - index
  );

  return (
    <div className={`${poppins.className} relative min-w-0`}>
      <label className={labelClass}>Select Year</label>

      <div className="relative mt-1.5">
        <button
          type="button"
          onClick={() => setIsOpen((previous) => !previous)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={`${fieldClass} ${
            isOpen ? activeFieldClass : normalFieldClass
          }`}
        >
          <CalendarDays
            size={16}
            className={isOpen ? "text-[#2E3192]" : "text-slate-600"}
          />
          <span className="min-w-0 flex-1 text-slate-800">
            {value || "Select year"}
          </span>
          <ChevronDown
            size={17}
            className={`text-slate-600 transition-transform ${
              isOpen ? "rotate-180 text-[#2E3192]" : ""
            }`}
          />
        </button>

        {isOpen && (
          <PickerPopup
            label="Choose year"
            onClose={() => setIsOpen(false)}
            width="max-w-[300px]"
          >
            <div className="mb-3">
              <p className="text-sm font-bold text-slate-900">Select Year</p>
              <p className="mt-0.5 text-[9px] font-semibold text-slate-500">
                Choose attendance year
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {years.map((year) => {
                const selected = value === String(year);

                return (
                  <button
                    key={year}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onChange(String(year));
                      setIsOpen(false);
                    }}
                    className={`flex h-10 items-center justify-between rounded-xl border px-3 text-[11px] font-bold transition-all ${
                      selected
                        ? "border-[#2E3192] bg-indigo-100 text-[#252875]"
                        : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-[#2E3192]"
                    }`}
                  >
                    {year}
                    {selected && <Check size={15} />}
                  </button>
                );
              })}
            </div>
          </PickerPopup>
        )}
      </div>
    </div>
  );
}

export default function AttendancePeriodPicker({
  rangeType,
  selectedDate,
  selectedYear,
  customStartDate,
  customEndDate,
  today,
  onSelectedDateChange,
  onSelectedYearChange,
  onCustomStartDateChange,
  onCustomEndDateChange,
}: AttendancePeriodPickerProps) {
  return (
    <div className={`${poppins.className} grid grid-cols-1 gap-4 sm:grid-cols-2`}>
      {rangeType === "DAY" && (
        <DatePickerField
          label="Select Date"
          value={selectedDate}
          onChange={onSelectedDateChange}
        />
      )}

      {rangeType === "MONTH" && (
        <MonthPickerField
          value={selectedDate.slice(0, 7)}
          onChange={onSelectedDateChange}
        />
      )}

      {rangeType === "YEAR" && (
        <YearPickerField
          value={selectedYear}
          onChange={onSelectedYearChange}
          today={today}
        />
      )}

      {rangeType === "CUSTOM" && (
        <>
          <DatePickerField
            label="Start Date"
            value={customStartDate}
            max={customEndDate || undefined}
            onChange={onCustomStartDateChange}
          />
          <DatePickerField
            label="End Date"
            value={customEndDate}
            min={customStartDate || undefined}
            onChange={onCustomEndDateChange}
          />
        </>
      )}
    </div>
  );
}
