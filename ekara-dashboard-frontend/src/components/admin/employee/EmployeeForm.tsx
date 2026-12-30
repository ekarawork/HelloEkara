"use client";

import {
  ChangeEvent,
  FormEvent,
  ReactNode,
  useEffect,
  useState,
} from "react";

import {
  X,
  Upload,
  Image as ImageIcon,
  UserRound,
  Mail,
  LockKeyhole,
  Phone,
  Hash,
  Building2,
  BriefcaseBusiness,
  CalendarDays,
  ShieldCheck,
  Check,
  Info,
  LoaderCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { Poppins } from "next/font/google";

import {
  EmployeeEmploymentType,
  EmployeeStatus,
} from "@/src/types/admin/employee.types";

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

export type EmployeeFormData = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  employee_code: string;
  department: string;
  designation: string;
  joining_date: string;
  employment_type: EmployeeEmploymentType;
  role: string;
  password: string;
  status: EmployeeStatus;
  profile_image: File | null;
};

interface EmployeeFormProps {
  mode?: "add" | "edit";

  initialData?: Partial<EmployeeFormData> & {
    profile_image_url?: string | null;
  };

  onClose?: () => void;

  onSubmit?: (
    data: EmployeeFormData
  ) => void;

  isLoading?: boolean;

  error?: string | null;
}

/* =========================================================
   CONSTANTS
========================================================= */

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

/* =========================================================
   EMPLOYMENT OPTIONS
========================================================= */

const employmentTypeOptions: {
  value: EmployeeEmploymentType;
  label: string;
}[] = [
  { value: "FULL_TIME", label: "Full Time" },
  { value: "PART_TIME", label: "Part Time" },
  { value: "INTERN", label: "Intern" },
  { value: "FREELANCER", label: "Freelancer" },
];

/* =========================================================
   DEFAULT FORM DATA
========================================================= */

const defaultFormData: EmployeeFormData = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  employee_code: "",
  department: "",
  designation: "",
  joining_date: "",
  employment_type: "FULL_TIME",
  role: "EMPLOYEE",
  password: "",
  status: "ACTIVE",
  profile_image: null,
};

/* =========================================================
   DATE HELPER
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
   COMPONENT
========================================================= */

export default function EmployeeForm({
  mode = "add",
  initialData,
  onClose,
  onSubmit,
  isLoading = false,
  error = null,
}: EmployeeFormProps) {
  const isEditMode = mode === "edit";

  /* =====================================================
     FORM STATE
  ===================================================== */

  const [formData, setFormData] =
    useState<EmployeeFormData>(defaultFormData);

  const [profilePreview, setProfilePreview] =
    useState<string | null>(null);

  const [validationError, setValidationError] =
    useState<string | null>(null);

const [openDropdown, setOpenDropdown] = useState<
  "employment" | "status" | null
>(null);

  /* =====================================================
     INITIAL DATA
  ===================================================== */

  useEffect(() => {
    if (!initialData) {
      return;
    }

    setFormData((previous) => ({
      ...previous,
      ...initialData,
      profile_image:
        initialData.profile_image ?? null,
    }));

    if (initialData.profile_image_url) {
      setProfilePreview(
        initialData.profile_image_url
      );
    }
  }, [initialData]);

  /* =====================================================
     CLEANUP PREVIEW URL
  ===================================================== */

  useEffect(() => {
    return () => {
      if (
        profilePreview &&
        profilePreview.startsWith("blob:")
      ) {
        URL.revokeObjectURL(profilePreview);
      }
    };
  }, [profilePreview]);

  /* =====================================================
     INPUT CHANGE
  ===================================================== */

  const handleChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const {
      name,
      value,
    } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setValidationError(null);
  };

  /* =====================================================
   JOINING DATE CHANGE
===================================================== */

const handleJoiningDateChange = (value: string) => {
  setFormData((previous) => ({
    ...previous,
    joining_date: value,
  }));

  setValidationError(null);
};

/* =====================================================
   EMPLOYMENT TYPE CHANGE
===================================================== */

const handleEmploymentTypeChange = (
  value: EmployeeEmploymentType
) => {
  setFormData((previous) => ({
    ...previous,
    employment_type: value,
  }));

  setValidationError(null);
  setOpenDropdown(null);
};

  /* =====================================================
     STATUS CHANGE
  ===================================================== */

const handleStatusChange = (value: EmployeeStatus) => {
  setFormData((previous) => ({
    ...previous,
    status: value,
  }));

  setValidationError(null);
  setOpenDropdown(null);
};

  /* =====================================================
     PROFILE IMAGE
  ===================================================== */

  const handleProfileImage = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    /* File type validation */

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setValidationError(
        "Only JPG, PNG and WEBP images are allowed."
      );

      event.target.value = "";
      return;
    }

    /* File size validation */

    if (file.size > MAX_IMAGE_SIZE) {
      setValidationError(
        "Profile image must not exceed 10 MB."
      );

      event.target.value = "";
      return;
    }

    setValidationError(null);

    setFormData((previous) => ({
      ...previous,
      profile_image: file,
    }));

    if (
      profilePreview &&
      profilePreview.startsWith("blob:")
    ) {
      URL.revokeObjectURL(profilePreview);
    }

    const previewUrl = URL.createObjectURL(file);

    setProfilePreview(previewUrl);
  };

  /* =====================================================
     SUBMIT
  ===================================================== */

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setValidationError(null);

    const firstName =
      formData.first_name.trim();

    const lastName =
      formData.last_name.trim();

    const email =
      formData.email.trim();

    const phone =
      formData.phone.trim();

    const employeeCode =
      formData.employee_code.trim();

    const department =
      formData.department.trim();

    const designation =
      formData.designation.trim();

    const role =
      formData.role.trim();

    /* Required validation */

    if (!firstName) {
      setValidationError(
        "First name is required."
      );
      return;
    }

    if (!lastName) {
      setValidationError(
        "Last name is required."
      );
      return;
    }

    if (!email) {
      setValidationError(
        "Employee email is required."
      );
      return;
    }

    if (!employeeCode) {
      setValidationError(
        "Employee code is required."
      );
      return;
    }

    if (!role) {
      setValidationError(
        "Employee role is required."
      );
      return;
    }

    /* Password validation */

    if (
      !isEditMode &&
      !formData.password
    ) {
      setValidationError(
        "Password is required."
      );
      return;
    }

    if (
      formData.password &&
      formData.password.length < 8
    ) {
      setValidationError(
        "Password must be at least 8 characters."
      );
      return;
    }

    /* Submit payload */

    onSubmit?.({
      ...formData,

      first_name: firstName,
      last_name: lastName,
      email,
      phone,
      employee_code: employeeCode,
      department,
      designation,
      role,
    });
  };

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div
      className={`${poppins.className} fixed inset-0 z-[100] box-border flex w-screen max-w-[100vw] items-center justify-center overflow-x-hidden overflow-y-auto bg-slate-950/50 px-3 py-3 backdrop-blur-[3px] sm:px-5 sm:py-5`}
    >
      <div className="relative flex max-h-[calc(100dvh-24px)] w-full min-w-0 max-w-[760px] flex-col overflow-hidden rounded-2xl border border-white/70 bg-white shadow-[0_25px_80px_rgba(15,23,42,0.25)] sm:max-h-[calc(100dvh-40px)]">

        {/* TOP ACCENT */}

        <div className="absolute left-0 right-0 top-0 z-20 h-[3px] bg-gradient-to-r from-[#2E3192] via-indigo-400 to-blue-300" />

        {/* HEADER */}

        <div className="shrink-0 border-b border-slate-100 bg-white px-4 pb-4 pt-5 sm:px-6 sm:pb-5 sm:pt-6">
          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] sm:h-12 sm:w-12">
              {isEditMode ? (
                <UserRound
                  size={21}
                  strokeWidth={1.8}
                />
              ) : (
                <BriefcaseBusiness
                  size={21}
                  strokeWidth={1.8}
                />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-lg">
                {isEditMode
                  ? "Edit Employee"
                  : "Add New Employee"}
              </h2>

              <p className="mt-1 text-[10px] leading-relaxed text-slate-500 sm:text-xs">
                {isEditMode
                  ? "Update the employee profile, employment information and account access."
                  : "Create the employee profile, employment information and login account."}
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
            <Info
              size={15}
              className="mt-0.5 shrink-0"
            />

            <span>
              {validationError || error}
            </span>
          </div>
        )}

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div
            className="
              min-h-0 flex-1 overflow-y-auto overscroll-contain
              px-4 py-4 sm:px-6 sm:py-5
              [&::-webkit-scrollbar]:w-[5px]
              [&::-webkit-scrollbar-track]:bg-slate-50
              [&::-webkit-scrollbar-thumb]:rounded-full
              [&::-webkit-scrollbar-thumb]:bg-indigo-200
              hover:[&::-webkit-scrollbar-thumb]:bg-[#2E3192]
              [scrollbar-color:#c7d2fe_#f8fafc]
              [scrollbar-width:thin]
            "
          >
            <div className="space-y-5">

              {/* EMPLOYEE INFORMATION */}

              <FormSection
                title="Employee Information"
                description="Enter the employee's personal and contact details."
                icon={<UserRound size={15} />}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <FormField
                    label="First name"
                    name="first_name"
                    placeholder="Enter first name"
                    value={formData.first_name}
                    onChange={handleChange}
                    icon={<UserRound size={16} />}
                    disabled={isLoading}
                  />

                  <FormField
                    label="Last name"
                    name="last_name"
                    placeholder="Enter last name"
                    value={formData.last_name}
                    onChange={handleChange}
                    icon={<UserRound size={16} />}
                    disabled={isLoading}
                  />

                  <FormField
                    label="Employee email"
                    name="email"
                    type="email"
                    placeholder="Enter employee email"
                    value={formData.email}
                    onChange={handleChange}
                    icon={<Mail size={16} />}
                    disabled={isLoading}
                  />

                  <FormField
                    label="Phone"
                    name="phone"
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={handleChange}
                    icon={<Phone size={16} />}
                    disabled={isLoading}
                  />

                </div>
              </FormSection>

              {/* PROFILE IMAGE */}

              <FormSection
                title="Profile Image"
                description="Upload an employee profile image."
                icon={<ImageIcon size={15} />}
              >
                <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-dashed border-indigo-200 bg-indigo-50/30 p-3 sm:flex-row sm:items-center">

                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-indigo-100 bg-white text-slate-400 shadow-sm">
                    {profilePreview ? (
                      <img
                        src={profilePreview}
                        alt="Profile preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon
                        size={23}
                        strokeWidth={1.5}
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold text-slate-700">
                      {formData.profile_image?.name ||
                        (initialData?.profile_image_url
                          ? "Current profile image"
                          : "Upload profile image")}
                    </p>

                    <p className="mt-1 text-[9px] leading-relaxed text-slate-400">
                      JPG, PNG or WebP format. Maximum file size 10 MB.
                    </p>
                  </div>

                  <label
                    className={`inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-white px-3 text-[10px] font-semibold text-[#2E3192] shadow-sm transition-all ${
                      isLoading
                        ? "cursor-not-allowed opacity-50"
                        : "cursor-pointer hover:border-indigo-300 hover:bg-indigo-50"
                    }`}
                  >
                    <Upload size={14} />
                    Choose Photo

                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={handleProfileImage}
                      disabled={isLoading}
                      className="hidden"
                    />
                  </label>

                </div>
              </FormSection>

              {/* EMPLOYMENT DETAILS */}

              <FormSection
                title="Employment Details"
                description="Add employee code, department and employment information."
                icon={<BriefcaseBusiness size={15} />}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <FormField
                    label="Employee code"
                    name="employee_code"
                    placeholder="EMP-001"
                    value={formData.employee_code}
                    onChange={handleChange}
                    icon={<Hash size={16} />}
                    disabled={isLoading}
                  />

                  <FormField
                    label="Department"
                    name="department"
                    placeholder="Enter department"
                    value={formData.department}
                    onChange={handleChange}
                    icon={<Building2 size={16} />}
                    disabled={isLoading}
                  />

                  <FormField
                    label="Designation"
                    name="designation"
                    placeholder="Enter designation"
                    value={formData.designation}
                    onChange={handleChange}
                    icon={<BriefcaseBusiness size={16} />}
                    disabled={isLoading}
                  />

                  <DatePickerField
                    label="Joining date"
                    value={formData.joining_date}
                    onChange={handleJoiningDateChange}
                    disabled={isLoading}
                  />

                </div>

                {/* EMPLOYMENT TYPE */}

                <CustomSelect
                  label="Employment type"
                  value={formData.employment_type}
                  selectedLabel={
                    employmentTypeOptions.find(
                      (option) =>
                        option.value === formData.employment_type
                    )?.label ?? "Select employment type"
                  }
                  placeholder="Select employment type"
                  disabled={isLoading}
                  isOpen={openDropdown === "employment"}
                  options={employmentTypeOptions}
                  emptyMessage="No employment types available"
                  onToggle={() =>
                    setOpenDropdown((previous) =>
                      previous === "employment" ? null : "employment"
                    )
                  }
                  onClose={() => setOpenDropdown(null)}
                  onSelect={(value) =>
                    handleEmploymentTypeChange(
                      value as EmployeeEmploymentType
                    )
                  }
                />
              </FormSection>

              {/* ACCOUNT ACCESS */}

              <FormSection
                title="Account Access"
                description="Configure employee login credentials and account status."
                icon={<ShieldCheck size={15} />}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <FormField
                    label="Employee role"
                    name="role"
                    placeholder="EMPLOYEE"
                    value={formData.role}
                    onChange={handleChange}
                    icon={<ShieldCheck size={16} />}
                    disabled={isLoading}
                  />

                  <FormField
                    label={
                      isEditMode
                        ? "New password (optional)"
                        : "Temporary password"
                    }
                    name="password"
                    type="password"
                    placeholder="Enter password"
                    value={formData.password}
                    onChange={handleChange}
                    icon={<LockKeyhole size={16} />}
                    autoComplete="new-password"
                    disabled={isLoading}
                  />

                </div>

               {/* ACCOUNT STATUS */}

                  <CustomSelect
                    label="Account status"
                    value={formData.status}
                    selectedLabel={
                      formData.status === "ACTIVE"
                        ? "Active"
                        : "Inactive"
                    }
                    placeholder="Select account status"
                    disabled={isLoading}
                    isOpen={openDropdown === "status"}
                    options={[
                      {
                        value: "ACTIVE",
                        label: "Active",
                      },
                      {
                        value: "INACTIVE",
                        label: "Inactive",
                      },
                    ]}
                    emptyMessage="No account status available"
                    onToggle={() =>
                      setOpenDropdown((previous) =>
                        previous === "status" ? null : "status"
                      )
                    }
                    onClose={() => setOpenDropdown(null)}
                    onSelect={(value) =>
                      handleStatusChange(value as EmployeeStatus)
                    }
                  />
              </FormSection>

              {/* INFORMATION */}

              <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 to-blue-50/50 px-3.5 py-3">

                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
                  <Info size={16} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-[#2E3192] sm:text-[11px]">
                    Employee information
                  </p>

                  <p className="mt-1 text-[9px] leading-relaxed text-slate-500 sm:text-[10px]">
                    {isEditMode
                      ? "Update the required employee details. Leave the password empty if you do not want to change it."
                      : "Please review the employee details, employment information and login credentials before saving."}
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
                    ? "Update Employee"
                    : "Create Employee"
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
   FORM FIELD
========================================================= */

interface FormFieldProps {
  label: string;
  name: string;
  value: string;
  placeholder?: string;
  type?: string;
  icon?: ReactNode;
  autoComplete?: string;
  disabled?: boolean;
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
  icon,
  autoComplete,
  disabled = false,
  onChange,
}: FormFieldProps) {
  return (
    <div className="min-w-0">

      <FormLabel>
        {label}
      </FormLabel>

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
          autoComplete={autoComplete}
          onChange={onChange}
          disabled={disabled}
          className={`h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/50 text-[11px] font-medium text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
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


/* =========================================================
   DATE PICKER FIELD
========================================================= */

interface DatePickerFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

function DatePickerField({
  label,
  value,
  onChange,
  disabled = false,
}: DatePickerFieldProps) {
  const today = new Date();

  const selectedDate = value
    ? parseLocalDate(value)
    : null;

  const [isOpen, setIsOpen] = useState(false);

  const [visibleMonth, setVisibleMonth] = useState(
    selectedDate
      ? new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          1
        )
      : new Date(
          today.getFullYear(),
          today.getMonth(),
          1
        )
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

  const totalDays = new Date(
    year,
    month + 1,
    0
  ).getDate();

  const formatDate = (date: Date) => {
    const dateYear = date.getFullYear();
    const dateMonth = String(
      date.getMonth() + 1
    ).padStart(2, "0");

    const dateDay = String(
      date.getDate()
    ).padStart(2, "0");

    return `${dateYear}-${dateMonth}-${dateDay}`;
  };

  const displayDate = selectedDate
    ? selectedDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

  const calendarCells = [
    ...Array(firstDay).fill(null),
    ...Array.from(
      { length: totalDays },
      (_, index) => index + 1
    ),
  ];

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

  const isSelected = (day: number) =>
    selectedDate?.getFullYear() === year &&
    selectedDate?.getMonth() === month &&
    selectedDate?.getDate() === day;

  const isToday = (day: number) =>
    today.getFullYear() === year &&
    today.getMonth() === month &&
    today.getDate() === day;

  const handleToday = () => {
    onChange(formatDate(today));

    setVisibleMonth(
      new Date(
        today.getFullYear(),
        today.getMonth(),
        1
      )
    );

    setIsOpen(false);
  };

  const handleClear = () => {
    onChange("");
    setIsOpen(false);
  };

  return (
    <div className="relative min-w-0">

      <FormLabel>
        {label}
      </FormLabel>

      {/* DATE TRIGGER */}

      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((previous) => !previous)}
        className={`group mt-1.5 flex h-11 w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-left outline-none transition-all duration-200 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
          isOpen
            ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
            : ""
        }`}
      >
        <span className="flex min-w-0 items-center gap-2.5">

          <CalendarDays
            size={16}
            className="shrink-0 text-slate-400 transition-colors group-hover:text-[#2E3192]"
          />

          <span
            className={`truncate text-[11px] font-medium ${
              displayDate
                ? "text-slate-700"
                : "text-slate-400"
            }`}
          >
            {displayDate || "Select joining date"}
          </span>

        </span>

        <ChevronDown
          size={15}
          className={`shrink-0 text-slate-400 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-[#2E3192]" : ""
          }`}
        />
      </button>

      {/* CALENDAR POPUP */}

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close calendar"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-[120] cursor-default bg-transparent"
          />

          <div className="absolute left-0 top-[calc(100%+10px)] z-[130] w-full min-w-[280px] max-w-[340px] rounded-[18px] border border-slate-200 bg-white p-3.5 shadow-[0_15px_45px_rgba(15,23,42,0.16)] sm:p-4">

            {/* CALENDAR HEADER */}

            <div className="mb-4 flex items-center justify-between gap-2">

              <div className="min-w-0">
                <p className="text-[12px] font-bold text-slate-800">
                  {monthLabel}
                </p>

                <p className="mt-0.5 text-[9px] text-slate-400">
                  Select joining date
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">

                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  aria-label="Previous month"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                >
                  <ChevronLeft size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  aria-label="Next month"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                >
                  <ChevronRight size={16} />
                </button>

              </div>
            </div>

            {/* WEEK DAYS */}

            <div className="mb-2 grid grid-cols-7 gap-1">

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
                  className="flex h-8 items-center justify-center text-[9px] font-semibold text-slate-400"
                >
                  {day}
                </div>
              ))}

            </div>

            {/* DATE GRID */}

            <div className="grid grid-cols-7 gap-1">

              {calendarCells.map((day, index) => (
                <div
                  key={`${year}-${month}-${index}`}
                  className="flex aspect-square items-center justify-center"
                >

                  {day ? (
                    <button
                      type="button"
                      onClick={() => selectDate(day)}
                      className={`relative flex h-full w-full items-center justify-center rounded-lg text-[10px] font-medium transition-all duration-150 ${
                        isSelected(day)
                          ? "bg-[#2E3192] text-white shadow-sm"
                          : isToday(day)
                            ? "border border-indigo-200 bg-indigo-50 font-bold text-[#2E3192] hover:bg-indigo-100"
                            : "text-slate-600 hover:bg-indigo-50 hover:text-[#2E3192]"
                      }`}
                    >
                      {day}

                      {isToday(day) && !isSelected(day) && (
                        <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[#2E3192]" />
                      )}
                    </button>
                  ) : (
                    <span />
                  )}

                </div>
              ))}

            </div>

            {/* FOOTER */}

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">

              <button
                type="button"
                onClick={handleClear}
                className="rounded-lg px-2.5 py-2 text-[10px] font-semibold text-slate-500 transition-colors hover:bg-red-50 hover:text-red-500"
              >
                Clear
              </button>

              <button
                type="button"
                onClick={handleToday}
                className="rounded-lg bg-indigo-50 px-3 py-2 text-[10px] font-semibold text-[#2E3192] transition-colors hover:bg-indigo-100"
              >
                Today
              </button>

            </div>

          </div>
        </>
      )}

    </div>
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
    value: string;
    label: string;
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

      <FormLabel>
        {label}
      </FormLabel>

      {/* SELECT TRIGGER */}

      <button
        type="button"
        disabled={disabled}
        onClick={onToggle}
        className={`group mt-1.5 flex h-11 w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-left outline-none transition-all duration-200 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
          isOpen
            ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
            : ""
        }`}
      >
        <span
          className={`min-w-0 truncate text-[11px] font-medium ${
            value
              ? "text-slate-700"
              : "text-slate-400"
          }`}
        >
          {selectedLabel || placeholder}
        </span>

        <ChevronDown
          size={15}
          className={`shrink-0 text-slate-400 transition-transform duration-200 group-hover:text-[#2E3192] ${
            isOpen
              ? "rotate-180 text-[#2E3192]"
              : ""
          }`}
        />
      </button>

      {/* DROPDOWN OPTIONS */}

      {isOpen && (
        <>
          <button
            type="button"
            aria-label={`Close ${label} dropdown`}
            onClick={onClose}
            className="fixed inset-0 z-[30] cursor-default bg-transparent"
          />

          <div className="absolute left-0 top-[calc(100%+10px)] z-[110] max-h-[260px] w-full overflow-y-auto rounded-[18px] border border-slate-200 bg-white p-2 shadow-[0_15px_45px_rgba(15,23,42,0.16)]">

            {options.length > 0 ? (
              <div className="space-y-1">

                {options.map((option) => {
                  const isSelected =
                    value === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() =>
                        onSelect(option.value)
                      }
                      className={`flex min-h-[42px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-150 ${
                        isSelected
                          ? "bg-indigo-50 text-[#2E3192]"
                          : "text-slate-600 hover:bg-slate-50 hover:text-[#2E3192]"
                      }`}
                    >
                      <span className="text-[11px] font-medium">
                        {option.label}
                      </span>

                      {isSelected && (
                        <Check
                          size={15}
                          strokeWidth={2.5}
                          className="shrink-0 text-[#2E3192]"
                        />
                      )}
                    </button>
                  );
                })}

              </div>
            ) : (
              <div className="px-3 py-5 text-center text-[10px] font-medium text-slate-400">
                {emptyMessage}
              </div>
            )}

          </div>
        </>
      )}

    </div>
  );
}