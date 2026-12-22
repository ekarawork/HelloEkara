"use client";

import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Wallet,
  Eye,
  MousePointerClick,
  Users,
  Info,
  FilePlus2,
  LoaderCircle,
  Check,
} from "lucide-react";

import { Poppins } from "next/font/google";

import {
  CreateClientPerformancePayload,
  UpdateClientPerformancePayload,
} from "@/src/types/admin/clientPerformance.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

export interface DataEntryDailyFormData {
  client_id: string;
  client_service_id: string;
  performance_date: string;
  daily_spend: string;
  impressions: string;
  clicks: string;
  leads: string;
}

interface BaseDataEntryDailyFormProps {
  clients?: DataEntryClientOption[];
  services?: DataEntryClientServiceOption[];
  onClose?: () => void;
  isLoading?: boolean;
  error?: string | null;
}

interface CreateDataEntryDailyFormProps
  extends BaseDataEntryDailyFormProps {
  mode?: "add";
  initialData?: undefined;
  onSubmit?: (
    data: CreateClientPerformancePayload
  ) => void;
}

interface UpdateDataEntryDailyFormProps
  extends BaseDataEntryDailyFormProps {
  mode: "edit";
  initialData?: Partial<DataEntryDailyFormData>;
  onSubmit?: (
    data: UpdateClientPerformancePayload
  ) => void;
}

type DataEntryDailyFormProps =
  | CreateDataEntryDailyFormProps
  | UpdateDataEntryDailyFormProps;

export interface DataEntryClientOption {
  id: number;
  uuid: string;
  name: string;
}

export interface DataEntryClientServiceOption {
  id: number;
  uuid: string;
  client_id: number;
  service_name: string;
  monthly_budget: number;
}

/* =========================================================
   SERVICE LABELS
========================================================= */

const serviceLabels: Record<string, string> = {
  META_ADS: "Meta Ads",
  GOOGLE_ADS: "Google Ads",
  WEBSITE_SALES: "Website Sales",
  ORGANIC_SOCIAL: "Organic Social",
};

/* =========================================================
   COMPONENT
========================================================= */

export default function DataEntryDailyForm(
  props: DataEntryDailyFormProps
) {
  const {
    initialData,
    clients = [],
    services = [],
    onClose,
    isLoading = false,
    error = null,
  } = props;

  const mode = props.mode ?? "add";
  const isEditMode = mode === "edit";

  const [formData, setFormData] =
    useState<DataEntryDailyFormData>({
      client_id: "",
      client_service_id: "",
      performance_date: "",
      daily_spend: "0",
      impressions: "0",
      clicks: "0",
      leads: "0",
    });

  const [validationError, setValidationError] =
    useState<string | null>(null);

  const [openDropdown, setOpenDropdown] =
    useState<"client" | "service" | null>(null);

  /* =====================================================
     INITIAL DATA
  ===================================================== */

  useEffect(() => {
    if (!initialData) {
      setFormData({
        client_id: "",
        client_service_id: "",
        performance_date: "",
        daily_spend: "0",
        impressions: "0",
        clicks: "0",
        leads: "0",
      });

      return;
    }

    setFormData((previous) => ({
      ...previous,
      ...initialData,
    }));
  }, [initialData]);

  /* =====================================================
     INPUT CHANGE
  ===================================================== */

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setValidationError(null);

    if (name === "client_id") {
      setFormData((previous) => ({
        ...previous,
        client_id: value,
        client_service_id: "",
      }));

      return;
    }

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /* =====================================================
     DATE CHANGE
  ===================================================== */

  const handleDateChange = (value: string) => {
    setValidationError(null);

    setFormData((previous) => ({
      ...previous,
      performance_date: value,
    }));
  };

  /* =====================================================
     CLIENT SELECT
  ===================================================== */

  const handleClientSelect = (value: string) => {
    setValidationError(null);

    setFormData((previous) => ({
      ...previous,
      client_id: value,
      client_service_id: "",
    }));

    setOpenDropdown(null);
  };

  /* =====================================================
     SERVICE SELECT
  ===================================================== */

  const handleServiceSelect = (value: string) => {
    setValidationError(null);

    setFormData((previous) => ({
      ...previous,
      client_service_id: value,
    }));

    setOpenDropdown(null);
  };

  /* =====================================================
     SUBMIT
  ===================================================== */

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setValidationError(null);

    if (!formData.client_id) {
      setValidationError("Client is required.");
      return;
    }

    if (!formData.client_service_id) {
      setValidationError("Client service is required.");
      return;
    }

    if (!formData.performance_date) {
      setValidationError("Performance date is required.");
      return;
    }

    const dailySpend = Number(formData.daily_spend);
    const impressions = Number(formData.impressions);
    const clicks = Number(formData.clicks);
    const leads = Number(formData.leads);

    if (
      !Number.isFinite(dailySpend) ||
      dailySpend < 0
    ) {
      setValidationError(
        "Daily spend must be a valid non-negative number."
      );
      return;
    }

    if (
      !Number.isSafeInteger(impressions) ||
      impressions < 0
    ) {
      setValidationError(
        "Impressions must be a valid non-negative whole number."
      );
      return;
    }

    if (
      !Number.isSafeInteger(clicks) ||
      clicks < 0
    ) {
      setValidationError(
        "Clicks must be a valid non-negative whole number."
      );
      return;
    }

    if (
      !Number.isSafeInteger(leads) ||
      leads < 0
    ) {
      setValidationError(
        "Leads must be a valid non-negative whole number."
      );
      return;
    }

    if (clicks > impressions) {
      setValidationError(
        "Clicks cannot be greater than impressions."
      );
      return;
    }

    if (leads > clicks) {
      setValidationError(
        "Leads cannot be greater than clicks."
      );
      return;
    }

    /* UPDATE PAYLOAD */

    if (props.mode === "edit") {
      const payload: UpdateClientPerformancePayload = {
        performance_date: formData.performance_date,
        daily_spend: dailySpend,
        impressions,
        clicks,
        leads,
      };

      props.onSubmit?.(payload);
      return;
    }

    /* CREATE PAYLOAD */

    const payload: CreateClientPerformancePayload = {
      client_id: Number(formData.client_id),
      client_service_id: Number(
        formData.client_service_id
      ),
      performance_date: formData.performance_date,
      daily_spend: dailySpend,
      impressions,
      clicks,
      leads,
    };

    props.onSubmit?.(payload);
  };

  /* =====================================================
     FILTER SERVICES BY CLIENT
  ===================================================== */

  const filteredServices = formData.client_id
    ? services.filter(
        (service) =>
          Number(service.client_id) ===
          Number(formData.client_id)
      )
    : [];

  const selectedClient =
    clients.find(
      (client) =>
        String(client.id) === formData.client_id
    )?.name || "Select client";

  const selectedService =
    filteredServices.find(
      (service) =>
        String(service.id) === formData.client_service_id
    );

  const selectedServiceLabel = selectedService
    ? serviceLabels[selectedService.service_name] ||
      selectedService.service_name
    : formData.client_id
      ? "Select service"
      : "Select client first";

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div
className={`${poppins.className} fixed inset-0 z-[100] box-border flex w-screen max-w-[100vw] items-center justify-center overflow-x-hidden overflow-y-auto bg-slate-950/50 px-3 py-3 backdrop-blur-[3px] sm:px-5 sm:py-5`}
    >
      <div className="relative box-border flex w-full min-w-0 max-w-[700px] flex-col overflow-hidden rounded-2xl border border-white/70 bg-white shadow-[0_25px_80px_rgba(15,23,42,0.25)] max-h-[calc(100dvh-24px)] sm:max-h-[calc(100dvh-40px)]">

        {/* TOP ACCENT */}

        <div className="absolute left-0 right-0 top-0 z-10 h-[3px] bg-gradient-to-r from-[#2E3192] via-indigo-400 to-blue-300" />

        {/* HEADER */}

        <div className="shrink-0 border-b border-slate-100 bg-white px-4 pb-4 pt-5 sm:px-6 sm:pb-5 sm:pt-6">
          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] sm:h-12 sm:w-12">
              <FilePlus2 size={21} strokeWidth={1.8} />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-lg">
                {isEditMode
                  ? "Edit Daily Performance"
                  : "Add Daily Performance"}
              </h2>

              <p className="mt-1 text-[10px] leading-relaxed text-slate-500 sm:text-xs">
                {isEditMode
                  ? "Update the client's daily performance data."
                  : "Add daily performance data for the selected client service."}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close form"
              disabled={isLoading}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 transition-all duration-200 hover:border-red-100 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={17} />
            </button>

          </div>
        </div>

        {/* ERROR */}

        {(validationError || error) && (
          <div className="mx-4 mt-3 flex shrink-0 items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-[10px] font-medium leading-relaxed text-red-600 sm:mx-6 sm:text-xs">
            <Info size={15} className="mt-0.5 shrink-0" />
            <span>{validationError || error}</span>
          </div>
        )}

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5
            [&::-webkit-scrollbar]:w-[5px]
            [&::-webkit-scrollbar-track]:bg-slate-50
            [&::-webkit-scrollbar-thumb]:rounded-full
            [&::-webkit-scrollbar-thumb]:bg-indigo-200
            hover:[&::-webkit-scrollbar-thumb]:bg-[#2E3192]
            [scrollbar-color:#c7d2fe_#f8fafc]
            [scrollbar-width:thin]"
          >
            <div className="space-y-5">

              {/* CLIENT INFORMATION */}

              <FormSection
                title="Client Information"
                description="Select the client and its associated service."
                icon={<Users size={15} />}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <CustomSelect
                    label="Client"
                    value={formData.client_id}
                    selectedLabel={selectedClient}
                    placeholder="Select client"
                    disabled={isLoading || isEditMode}
                    isOpen={openDropdown === "client"}
                    onToggle={() =>
                      setOpenDropdown((previous) =>
                        previous === "client" ? null : "client"
                      )
                    }
                    onClose={() => setOpenDropdown(null)}
                    onSelect={handleClientSelect}
                    options={clients.map((client) => ({
                      label: client.name,
                      value: String(client.id),
                    }))}
                    emptyMessage="No clients available"
                  />

                  <CustomSelect
                    label="Client Service"
                    value={formData.client_service_id}
                    selectedLabel={selectedServiceLabel}
                    placeholder={
                      formData.client_id
                        ? "Select service"
                        : "Select client first"
                    }
                    disabled={
                      isLoading ||
                      isEditMode ||
                      !formData.client_id
                    }
                    isOpen={openDropdown === "service"}
                    onToggle={() =>
                      setOpenDropdown((previous) =>
                        previous === "service" ? null : "service"
                      )
                    }
                    onClose={() => setOpenDropdown(null)}
                    onSelect={handleServiceSelect}
                    options={filteredServices.map((service) => ({
                      label:
                        serviceLabels[service.service_name] ||
                        service.service_name,
                      value: String(service.id),
                    }))}
                    emptyMessage="No services available"
                  />

                </div>
              </FormSection>

              {/* PERFORMANCE DETAILS */}

              <FormSection
                title="Performance Details"
                description="Enter the daily performance figures."
                icon={<MousePointerClick size={15} />}
              >

                {/* CUSTOM DATE PICKER */}

                <DatePickerField
                  label="Performance Date"
                  value={formData.performance_date}
                  disabled={isLoading}
                  onChange={handleDateChange}
                />

                <FormField
                  label="Daily Ad Spend"
                  name="daily_spend"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="5000.00"
                  value={formData.daily_spend}
                  onChange={handleChange}
                  disabled={isLoading}
                  icon={<Wallet size={16} />}
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <FormField
                    label="Impressions / Views"
                    name="impressions"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="10000"
                    value={formData.impressions}
                    onChange={handleChange}
                    disabled={isLoading}
                    icon={<Eye size={16} />}
                  />

                  <FormField
                    label="Clicks"
                    name="clicks"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="500"
                    value={formData.clicks}
                    onChange={handleChange}
                    disabled={isLoading}
                    icon={<MousePointerClick size={16} />}
                  />

                </div>

                <FormField
                  label="Leads"
                  name="leads"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="50"
                  value={formData.leads}
                  onChange={handleChange}
                  disabled={isLoading}
                  icon={<Users size={16} />}
                />

              </FormSection>

              {/* INFO */}

              <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 to-blue-50/50 px-3.5 py-3">

                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
                  <Info size={16} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-[#2E3192] sm:text-[11px]">
                    {isEditMode
                      ? "Performance edit"
                      : "Performance data"}
                  </p>

                  <p className="mt-1 text-[9px] leading-relaxed text-slate-500 sm:text-[10px]">
                    {isEditMode
                      ? "After the second edit this record becomes locked."
                      : "Once saved, this record can be edited up to 2 times."}
                  </p>
                </div>

              </div>

            </div>
          </div>

          {/* FOOTER */}

          <div className="z-10 shrink-0 border-t border-slate-100 bg-white px-4 py-3.5 sm:px-6">
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">

              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-xs font-semibold text-slate-600 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#4144B5] px-5 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(46,49,146,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_7px_18px_rgba(46,49,146,0.25)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isLoading ? (
                  <>
                    <LoaderCircle
                      size={15}
                      className="animate-spin"
                    />
                    Saving...
                  </>
                ) : (
                  isEditMode
                    ? "Update Performance"
                    : "Add Performance"
                )}
              </button>

            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

/* =========================================================
   CUSTOM DATE PICKER
========================================================= */

interface DatePickerFieldProps {
  label: string;
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}

function DatePickerField({
  label,
  value,
  disabled = false,
  onChange,
}: DatePickerFieldProps) {
  const today = new Date();

  const selectedDate = value
    ? parseLocalDate(value)
    : null;

  const [isOpen, setIsOpen] = useState(false);

  const [visibleMonth, setVisibleMonth] = useState(
    () =>
      selectedDate
        ? new Date(
            selectedDate.getFullYear(),
            selectedDate.getMonth(),
            1
          )
        : new Date(today.getFullYear(), today.getMonth(), 1)
  );

  useEffect(() => {
    if (selectedDate) {
      setVisibleMonth(
        new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          1
        )
      );
    }
  }, [value]);

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();

  const monthLabel = visibleMonth.toLocaleDateString(
    "en-US",
    {
      month: "long",
      year: "numeric",
    }
  );

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const calendarCells = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: totalDays }, (_, index) => index + 1),
  ];

  const formatDate = (date: Date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");

    return `${yyyy}-${mm}-${dd}`;
  };

  const changeMonth = (direction: number) => {
    setVisibleMonth(
      new Date(year, month + direction, 1)
    );
  };

  const selectDate = (day: number) => {
    const date = new Date(year, month, day);

    onChange(formatDate(date));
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

  const displayValue = selectedDate
    ? selectedDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Select performance date";

  return (
    <div className="min-w-0">
      <FormLabel>{label}</FormLabel>

      <div className="relative mt-1.5">

        {/* DATE INPUT TRIGGER */}

        <button
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen((previous) => !previous)}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className={`group flex h-11 w-full items-center gap-3 rounded-xl border bg-slate-50/50 px-3.5 text-left text-[11px] font-medium outline-none transition-all duration-200 sm:text-xs ${
            isOpen
              ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
              : "border-slate-200 hover:border-indigo-200"
          } disabled:cursor-not-allowed disabled:border-slate-100 disabled:bg-slate-50 disabled:text-slate-400`}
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

        {/* CALENDAR POPUP */}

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
              aria-label="Choose performance date"
              className="absolute left-0 top-[calc(100%+10px)] z-[130] w-full min-w-[280px] max-w-[340px] rounded-[20px] border border-slate-200/90 bg-white p-4 shadow-[0_20px_55px_rgba(15,23,42,0.18)] ring-1 ring-black/[0.02] animate-in fade-in slide-in-from-top-2 duration-200"
            >

              {/* CALENDAR HEADER */}

              <div className="mb-4 flex items-center justify-between gap-2">

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold tracking-tight text-slate-900">
                    {monthLabel}
                  </p>

                  <p className="mt-0.5 text-[9px] font-medium text-slate-400">
                    Select a date
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">

                  <button
                    type="button"
                    onClick={() => changeMonth(-1)}
                    aria-label="Previous month"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => changeMonth(1)}
                    aria-label="Next month"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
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
                      className="flex h-8 items-center justify-center text-[10px] font-bold text-slate-400"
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

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => selectDate(day)}
                      aria-label={`${monthLabel} ${day}`}
                      aria-pressed={selected}
                      className={`relative flex h-9 items-center justify-center rounded-lg text-[11px] font-semibold transition-all duration-150 ${
                        selected
                          ? "bg-[#2E3192] text-white shadow-[0_3px_8px_rgba(46,49,146,0.25)]"
                          : currentDay
                            ? "border border-indigo-200 bg-indigo-50 text-[#2E3192] hover:bg-indigo-100"
                            : "text-slate-700 hover:bg-indigo-50 hover:text-[#2E3192]"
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

              {/* FOOTER */}

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">

                <button
                  type="button"
                  onClick={() => {
                    onChange("");
                    setIsOpen(false);
                  }}
                  className="rounded-lg px-2 py-1.5 text-[10px] font-semibold text-slate-400 transition-colors hover:bg-slate-50 hover:text-red-500"
                >
                  Clear
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onChange(formatDate(today));
                    setVisibleMonth(
                      new Date(
                        today.getFullYear(),
                        today.getMonth(),
                        1
                      )
                    );
                    setIsOpen(false);
                  }}
                  className="rounded-lg bg-indigo-50 px-3 py-1.5 text-[10px] font-bold text-[#2E3192] transition-colors hover:bg-indigo-100"
                >
                  Today
                </button>

              </div>
            </div>
          </>
        )}

      </div>
    </div>
  );
}

/* =========================================================
   DATE PARSER
========================================================= */

function parseLocalDate(value: string): Date | null {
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
}

/* =========================================================
   FORM SECTION
========================================================= */

function FormSection({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0">

      <div className="mb-3 flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-[#2E3192]">
          {icon}
        </div>

        <div className="min-w-0">
          <h3 className="text-[11px] font-bold text-slate-800 sm:text-xs">
            {title}
          </h3>

          <p className="mt-0.5 text-[9px] text-slate-400 sm:text-[10px]">
            {description}
          </p>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-4">
        {children}
      </div>

    </section>
  );
}

/* =========================================================
   CUSTOM SELECT
========================================================= */

interface CustomSelectProps {
  label: string;
  value: string;
  selectedLabel: string;
  placeholder: string;
  disabled?: boolean;
  isOpen: boolean;
  options: {
    label: string;
    value: string;
  }[];
  emptyMessage: string;
  onToggle: () => void;
  onClose: () => void;
  onSelect: (value: string) => void;
}

function CustomSelect({
  label,
  value,
  selectedLabel,
  placeholder,
  disabled = false,
  isOpen,
  options,
  emptyMessage,
  onToggle,
  onClose,
  onSelect,
}: CustomSelectProps) {
  return (
    <div className="relative min-w-0">

      <FormLabel>{label}</FormLabel>

      <div className="relative mt-1.5">

        <button
          type="button"
          onClick={onToggle}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={`
            flex h-11 w-full items-center justify-between gap-3
            rounded-xl border bg-slate-50/50 px-3.5
            text-left text-[11px] font-semibold outline-none
            transition-all duration-200 sm:text-xs
            disabled:cursor-not-allowed disabled:border-slate-100
            disabled:bg-slate-50 disabled:text-slate-400
            ${
              isOpen
                ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
                : "border-slate-200 hover:border-indigo-200"
            }
          `}
        >
          <span
            className={`min-w-0 flex-1 truncate ${
              value
                ? "text-slate-700"
                : "text-slate-400"
            }`}
          >
            {selectedLabel || placeholder}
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

        {isOpen && (
          <>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Close dropdown"
              onClick={onClose}
              className="fixed inset-0 z-30 cursor-default"
            />

            <div
              role="listbox"
              aria-label={`${label} options`}
              className="absolute left-0 top-[calc(100%+10px)] z-[110] max-h-[260px] w-full min-w-[220px] overflow-y-auto rounded-[18px] border border-slate-200/90 bg-white p-2 shadow-[0_18px_45px_rgba(15,23,42,0.15)] ring-1 ring-black/[0.02] animate-in fade-in slide-in-from-top-2 duration-200"
            >
              {options.length > 0 ? (
                options.map((option) => {
                  const isSelected =
                    option.value === value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() =>
                        onSelect(option.value)
                      }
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
                })
              ) : (
                <div className="px-3 py-5 text-center text-[11px] font-medium text-slate-400">
                  {emptyMessage}
                </div>
              )}
            </div>
          </>
        )}

      </div>
    </div>
  );
}

/* =========================================================
   FORM FIELD
========================================================= */

interface FormFieldProps {
  label: string;
  name: string;
  value: string;
  placeholder?: string;
  type?: string;
  min?: string;
  step?: string;
  disabled?: boolean;
  icon?: ReactNode;
  onChange: (
    event: ChangeEvent<HTMLInputElement>
  ) => void;
}

function FormField({
  label,
  name,
  value,
  placeholder,
  type = "text",
  min,
  step,
  disabled = false,
  icon,
  onChange,
}: FormFieldProps) {
  return (
    <div className="min-w-0">

      <FormLabel>{label}</FormLabel>

      <div className="group relative mt-1.5">

        {icon && (
          <div className="pointer-events-none absolute left-3 top-1/2 z-[1] flex -translate-y-1/2 items-center justify-center text-slate-400 transition-colors duration-200 group-focus-within:text-[#2E3192]">
            {icon}
          </div>
        )}

        <input
          type={type}
          name={name}
          value={value}
          placeholder={placeholder}
          min={min}
          step={step}
          disabled={disabled}
          onChange={onChange}
          className={`h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/50 text-[11px] font-medium text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:border-slate-100 disabled:bg-slate-50 disabled:text-slate-400 ${
            icon ? "pl-10 pr-3" : "px-3"
          }`}
        />

      </div>

    </div>
  );
}

/* =========================================================
   FORM LABEL
========================================================= */

function FormLabel({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <label className="block text-[10px] font-semibold text-slate-600 sm:text-[11px]">
      {children}
    </label>
  );
}