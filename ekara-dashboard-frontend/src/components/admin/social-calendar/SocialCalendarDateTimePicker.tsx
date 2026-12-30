"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  CalendarDays,
  Clock3,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

interface SocialCalendarDateTimePickerProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

/* =========================================================
   HELPERS
========================================================= */

const pad = (value: number) =>
  String(value).padStart(2, "0");

const formatDate = (date: Date) => {
  const yyyy = date.getFullYear();
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());

  return `${yyyy}-${mm}-${dd}`;
};

const parseLocalDate = (value: string): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);

  const date = new Date(year, month, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
};

const getTodayKey = () => formatDate(new Date());

const getNextAvailableTime = () => {
  const now = new Date();

  now.setSeconds(0, 0);
  now.setMinutes(now.getMinutes() + 1);

  return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function SocialCalendarDateTimePicker({
  value,
  onChange,
  disabled = false,
}: SocialCalendarDateTimePickerProps) {
  const pickerRef = useRef<HTMLDivElement>(null);

  const today = new Date();
  const todayKey = formatDate(today);

  const [isOpen, setIsOpen] = useState(false);

  const [selectedDate, setSelectedDate] = useState(
    value ? value.slice(0, 10) : ""
  );

  const [selectedTime, setSelectedTime] = useState(
    value ? value.slice(11, 16) : "09:00"
  );

  const [visibleMonth, setVisibleMonth] = useState(() => {
    const initialDate =
      parseLocalDate(value.slice(0, 10)) ?? today;

    return new Date(
      initialDate.getFullYear(),
      initialDate.getMonth(),
      1
    );
  });

  /* =======================================================
     SYNC VALUE
  ======================================================= */

  useEffect(() => {
    if (!value) {
      setSelectedDate("");
      setSelectedTime("09:00");
      return;
    }

    const datePart = value.slice(0, 10);
    const timePart = value.slice(11, 16);

    setSelectedDate(datePart);
    setSelectedTime(timePart || "09:00");

    const parsedDate = parseLocalDate(datePart);

    if (parsedDate) {
      setVisibleMonth(
        new Date(
          parsedDate.getFullYear(),
          parsedDate.getMonth(),
          1
        )
      );
    }
  }, [value]);

  /* =======================================================
     CLOSE ON OUTSIDE CLICK / ESCAPE
  ======================================================= */

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [isOpen]);

  /* =======================================================
     SELECTED DATE
  ======================================================= */

  const selectedDateObject = selectedDate
    ? parseLocalDate(selectedDate)
    : null;

  const displayValue = selectedDateObject
    ? selectedDateObject.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Select date";

  const monthLabel = visibleMonth.toLocaleDateString(
    "en-US",
    {
      month: "long",
      year: "numeric",
    }
  );

  /* =======================================================
     CALENDAR CELLS
     Same layout as AttendanceDatePicker
  ======================================================= */

  const calendarCells = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();

    const firstDay = new Date(year, month, 1).getDay();

    const totalDays = new Date(
      year,
      month + 1,
      0
    ).getDate();

    return [
      ...Array.from(
        { length: firstDay },
        () => null as number | null
      ),
      ...Array.from(
        { length: totalDays },
        (_, index) => index + 1
      ),
    ];
  }, [visibleMonth]);

  /* =======================================================
     DATE HELPERS
  ======================================================= */

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();

  const changeMonth = (direction: number) => {
    setVisibleMonth(
      new Date(year, month + direction, 1)
    );
  };

  const isToday = (day: number) =>
    today.getFullYear() === year &&
    today.getMonth() === month &&
    today.getDate() === day;

  const isSelected = (day: number) =>
    selectedDateObject?.getFullYear() === year &&
    selectedDateObject?.getMonth() === month &&
    selectedDateObject?.getDate() === day;

  const isPastDate = (day: number) => {
    const dateKey = formatDate(
      new Date(year, month, day)
    );

    return dateKey < getTodayKey();
  };

  /* =======================================================
     TIME VALIDATION
  ======================================================= */

  const isTimeDisabled = (
    date: string,
    time: string
  ) => {
    if (date !== getTodayKey()) {
      return false;
    }

    const [hours, minutes] = time
      .split(":")
      .map(Number);

    const selected = new Date();

    selected.setHours(hours, minutes, 0, 0);

    return selected.getTime() <= Date.now();
  };

  const getValidTimeForDate = (
    date: string,
    currentTime: string
  ) => {
    if (isTimeDisabled(date, currentTime)) {
      return getNextAvailableTime();
    }

    return currentTime;
  };

  /* =======================================================
     DATE SELECTION
  ======================================================= */

  const selectDate = (day: number) => {
    const date = new Date(year, month, day);
    const dateKey = formatDate(date);

    if (dateKey < getTodayKey()) return;

    const nextTime = getValidTimeForDate(
      dateKey,
      selectedTime
    );

    setSelectedDate(dateKey);
    setSelectedTime(nextTime);
    setIsOpen(false);

    onChange(`${dateKey}T${nextTime}`);
  };

  const selectToday = () => {
    const nextTime = getValidTimeForDate(
      todayKey,
      selectedTime
    );

    setSelectedDate(todayKey);
    setSelectedTime(nextTime);

    setVisibleMonth(
      new Date(
        today.getFullYear(),
        today.getMonth(),
        1
      )
    );

    setIsOpen(false);

    onChange(`${todayKey}T${nextTime}`);
  };

  /* =======================================================
     CLEAR DATE
  ======================================================= */

  const handleClear = () => {
    setSelectedDate("");
    setSelectedTime("09:00");
    setIsOpen(false);

    onChange("");
  };

  /* =======================================================
     TIME SELECTION
  ======================================================= */

  const hour = selectedTime.split(":")[0] || "09";
  const minute = selectedTime.split(":")[1] || "00";

  const hourOptions = Array.from(
    { length: 24 },
    (_, index) => pad(index)
  );

  const minuteOptions = Array.from(
    { length: 60 },
    (_, index) => pad(index)
  );

  const isHourDisabled = (hourValue: string) => {
    if (selectedDate !== getTodayKey()) {
      return false;
    }

    const now = new Date();
    const selectedHour = Number(hourValue);

    return selectedHour < now.getHours();
  };

  const handleTimeChange = (nextTime: string) => {
    if (
      selectedDate &&
      isTimeDisabled(selectedDate, nextTime)
    ) {
      return;
    }

    setSelectedTime(nextTime);

    if (selectedDate) {
      onChange(`${selectedDate}T${nextTime}`);
    }
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      ref={pickerRef}
      className="w-full min-w-0 space-y-4"
    >
      {/* =====================================================
          DATE PICKER
      ===================================================== */}

      <div className="relative z-20 min-w-0">
        <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
          <CalendarDays size={13} strokeWidth={1.9} />
          Schedule Date
        </label>

        <div className="relative mt-1.5">
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              if (!isOpen && selectedDateObject) {
                setVisibleMonth(
                  new Date(
                    selectedDateObject.getFullYear(),
                    selectedDateObject.getMonth(),
                    1
                  )
                );
              }

              setIsOpen((previous) => !previous);
            }}
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            className={`
              group flex h-11 w-full items-center gap-3
              rounded-xl border bg-slate-50/50
              px-3.5 text-left text-xs font-medium
              outline-none transition-all duration-200
              sm:text-sm
              ${
                isOpen
                  ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
                  : "border-slate-200 hover:border-indigo-200"
              }
              disabled:cursor-not-allowed disabled:opacity-50
            `}
          >
            <CalendarDays
              size={16}
              className={`shrink-0 ${
                isOpen
                  ? "text-[#2E3192]"
                  : "text-slate-400"
              }`}
            />

            <span
              className={`min-w-0 flex-1 truncate ${
                selectedDate
                  ? "text-slate-700"
                  : "text-slate-400"
              }`}
            >
              {displayValue}
            </span>

            <ChevronDown
              size={17}
              className={`shrink-0 text-slate-400 transition-transform duration-200 ${
                isOpen
                  ? "rotate-180 text-[#2E3192]"
                  : ""
              }`}
            />
          </button>

          {/* CALENDAR DROPDOWN */}

          {isOpen && (
            <>
              <button
                type="button"
                tabIndex={-1}
                aria-label="Close calendar"
                onClick={() => setIsOpen(false)}
                className="fixed inset-0 z-[120] cursor-default"
              />

              <div
                role="dialog"
                aria-label="Choose schedule date"
                className="
                  absolute left-0 top-[calc(100%+10px)]
                  z-[130] w-full min-w-[280px]
                  max-w-[340px] rounded-[20px]
                  border border-slate-200/90
                  bg-white p-4
                  shadow-[0_20px_55px_rgba(15,23,42,0.18)]
                "
              >
                {/* CALENDAR HEADER */}

                <div className="mb-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold tracking-tight text-slate-900">
                      {monthLabel}
                    </p>

                    <p className="mt-0.5 text-[9px] font-medium text-slate-400">
                      Select schedule date
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => changeMonth(-1)}
                      aria-label="Previous month"
                      className="
                        flex h-8 w-8 items-center justify-center
                        rounded-lg border border-slate-200
                        text-slate-500 transition-all
                        hover:border-indigo-200
                        hover:bg-indigo-50 hover:text-[#2E3192]
                        disabled:opacity-40
                      "
                    >
                      <ChevronLeft size={17} />
                    </button>

                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => changeMonth(1)}
                      aria-label="Next month"
                      className="
                        flex h-8 w-8 items-center justify-center
                        rounded-lg border border-slate-200
                        text-slate-500 transition-all
                        hover:border-indigo-200
                        hover:bg-indigo-50 hover:text-[#2E3192]
                        disabled:opacity-40
                      "
                    >
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>

                {/* WEEK DAYS */}

                <div className="mb-2 grid grid-cols-7 gap-1">
                  {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(
                    (day) => (
                      <div
                        key={day}
                        className="
                          flex h-8 items-center justify-center
                          text-[10px] font-bold text-slate-400
                        "
                      >
                        {day}
                      </div>
                    )
                  )}
                </div>

                {/* DATE GRID */}

                <div className="grid grid-cols-7 gap-1">
                  {calendarCells.map((day, index) => {
                    if (day === null) {
                      return (
                        <div
                          key={`empty-${index}`}
                          className="h-9"
                        />
                      );
                    }

                    const selected = isSelected(day);
                    const currentDay = isToday(day);
                    const past = isPastDate(day);

                    return (
                      <button
                        key={day}
                        type="button"
                        disabled={disabled || past}
                        onClick={() => selectDate(day)}
                        aria-label={`${monthLabel} ${day}`}
                        aria-pressed={selected}
                        className={`
                          relative flex h-9 items-center
                          justify-center rounded-lg
                          text-[11px] font-semibold
                          transition-all duration-150
                          ${
                            selected
                              ? "bg-[#2E3192] text-white shadow-[0_3px_8px_rgba(46,49,146,0.25)]"
                              : currentDay
                                ? "border border-indigo-200 bg-indigo-50 text-[#2E3192] hover:bg-indigo-100"
                                : "text-slate-700 hover:bg-indigo-50 hover:text-[#2E3192]"
                          }
                          ${
                            past
                              ? "cursor-not-allowed opacity-30"
                              : ""
                          }
                        `}
                      >
                        {day}

                        {currentDay && !selected && (
                          <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[#2E3192]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* FOOTER */}

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={handleClear}
                    className="
                      rounded-lg px-2 py-1.5
                      text-[10px] font-semibold
                      text-slate-400 transition-colors
                      hover:bg-slate-50 hover:text-red-500
                      disabled:opacity-50
                    "
                  >
                    Clear
                  </button>

                  <button
                    type="button"
                    disabled={disabled}
                    onClick={selectToday}
                    className="
                      rounded-lg bg-indigo-50
                      px-3 py-1.5 text-[10px]
                      font-bold text-[#2E3192]
                      transition-colors hover:bg-indigo-100
                      disabled:opacity-50
                    "
                  >
                    Today
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* =====================================================
          TIME PICKER
      ===================================================== */}

      <div className="relative z-10 min-w-0">
        <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
          <Clock3 size={13} strokeWidth={1.9} />
          Schedule Time
        </label>

        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
          {/* HOUR */}

          <div className="min-w-0">
            <label className="mb-1.5 block text-[10px] font-medium text-slate-400">
              Hour
            </label>

            <select
              value={hour}
              disabled={disabled}
              onChange={(event) => {
                handleTimeChange(
                  `${event.target.value}:${minute}`
                );
              }}
              className="
                h-11 w-full rounded-xl
                border border-slate-200
                bg-slate-50/50 px-3
                text-xs font-semibold text-slate-700
                outline-none transition-all
                hover:border-slate-300
                focus:border-[#2E3192]
                focus:bg-white
                focus:ring-[3px] focus:ring-[#2E3192]/10
                disabled:cursor-not-allowed disabled:opacity-50
              "
            >
              {hourOptions.map((item) => (
                <option
                  key={item}
                  value={item}
                  disabled={isHourDisabled(item)}
                >
                  {item}
                </option>
              ))}
            </select>
          </div>

          <span className="mb-3 text-sm font-bold text-slate-400">
            :
          </span>

          {/* MINUTE */}

          <div className="min-w-0">
            <label className="mb-1.5 block text-[10px] font-medium text-slate-400">
              Minute
            </label>

            <select
              value={minute}
              disabled={disabled}
              onChange={(event) => {
                handleTimeChange(
                  `${hour}:${event.target.value}`
                );
              }}
              className="
                h-11 w-full rounded-xl
                border border-slate-200
                bg-slate-50/50 px-3
                text-xs font-semibold text-slate-700
                outline-none transition-all
                hover:border-slate-300
                focus:border-[#2E3192]
                focus:bg-white
                focus:ring-[3px] focus:ring-[#2E3192]/10
                disabled:cursor-not-allowed disabled:opacity-50
              "
            >
              {minuteOptions.map((item) => {
                const time = `${hour}:${item}`;

                return (
                  <option
                    key={item}
                    value={item}
                    disabled={
                      selectedDate
                        ? isTimeDisabled(selectedDate, time)
                        : false
                    }
                  >
                    {item}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        <p className="mt-1.5 text-[10px] text-slate-400">
          Select time in 24-hour format.
        </p>
      </div>

      {/* =====================================================
          SELECTED DATE & TIME
      ===================================================== */}

      <div className="
        flex items-center justify-between gap-3
        rounded-xl border border-indigo-100
        bg-indigo-50/70 px-3.5 py-3
      ">
        <div className="min-w-0">
          <p className="text-[9px] font-bold uppercase tracking-wider text-indigo-400">
            Scheduled Date & Time
          </p>

          <p className="mt-1 truncate text-xs font-bold text-indigo-900">
            {selectedDateObject
              ? `${displayValue} · ${selectedTime}`
              : "Select a date and time"}
          </p>
        </div>

        <div className="
          flex h-8 w-8 shrink-0 items-center
          justify-center rounded-lg bg-white shadow-sm
        ">
          <Check
            size={16}
            className="text-indigo-600"
          />
        </div>
      </div>
    </div>
  );
}