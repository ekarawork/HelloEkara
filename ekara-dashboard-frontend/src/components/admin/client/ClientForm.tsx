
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
  Upload,
  Image as ImageIcon,
  UserRound,
  Mail,
  LockKeyhole,
  Wallet,
  Globe,
  FileText,
  BriefcaseBusiness,
  Check,
  Info,
  LoaderCircle,
  Building2,
  Link2,
} from "lucide-react";
import {
  FaInstagram,
  FaFacebook,
  FaLinkedin,
  FaYoutube,
} from "react-icons/fa";
import { Poppins } from "next/font/google";

import {
  ClientServiceName,
} from "@/src/types/admin/client.types";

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

export interface ClientServiceFormData {
  service_name: ClientServiceName;
  monthly_budget: string;
}

export interface ClientFormData {
  name: string;
  email: string;
  login_id: string;
  password: string;

  monthly_service_fee: string;

  website_url: string;
  instagram_url: string;
  facebook_url: string;
  linkedin_url: string;
  youtube_url: string;

  profile_photo: File | null;
  agreement_contract: File | null;

  meta_ads_budget: string;
  google_ads_budget: string;
  website_sales_budget: string;
  organic_social_budget: string;

  services: ClientServiceFormData[];
}

export interface ClientFormSubmitData
  extends Omit<ClientFormData, "monthly_service_fee" | "services"> {
  monthly_service_fee: number;

  services: {
    service_name: ClientServiceName;
    monthly_budget: number;
  }[];
}

interface ClientFormProps {
  mode?: "add" | "edit";
  initialData?: Partial<ClientFormData>;
  onClose?: () => void;
  onSubmit?: (data: ClientFormSubmitData) => void;
  isLoading?: boolean;
  error?: string | null;
}

/* =========================================================
   CONSTANTS
========================================================= */

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_PDF_SIZE = 10 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

const ALLOWED_PDF_TYPES = [
  "application/pdf",
];

/* =========================================================
   SERVICE OPTIONS
========================================================= */

const serviceOptions: {
  id: ClientServiceName;
  label: string;
  description: string;
}[] = [
  {
    id: "META_ADS",
    label: "Meta Ads",
    description: "Daily spend, impressions, clicks and leads",
  },
  {
    id: "GOOGLE_ADS",
    label: "Google Ads",
    description: "Daily spend, impressions, clicks and leads",
  },
  {
    id: "WEBSITE_SALES",
    label: "Website Sales",
    description: "Daily sales, revenue and ROAS",
  },
  {
    id: "ORGANIC_SOCIAL",
    label: "Organic Social",
    description: "Daily views, reach and followers",
  },
];

/* =========================================================
   INITIAL FORM DATA
========================================================= */

const defaultFormData: ClientFormData = {
  name: "",
  email: "",
  login_id: "",
  password: "",

  monthly_service_fee: "",

  website_url: "",
  instagram_url: "",
  facebook_url: "",
  linkedin_url: "",
  youtube_url: "",

  profile_photo: null,
  agreement_contract: null,

  meta_ads_budget: "",
  google_ads_budget: "",
  website_sales_budget: "",
  organic_social_budget: "",

  services: [],
};

/* =========================================================
   COMPONENT
========================================================= */

export default function ClientForm({
  mode = "add",
  initialData,
  onClose,
  onSubmit,
  isLoading = false,
  error = null,
}: ClientFormProps) {
  const isEditMode = mode === "edit";

  const [formData, setFormData] =
    useState<ClientFormData>(defaultFormData);

  const [profilePreview, setProfilePreview] =
    useState<string | null>(null);

  const [validationError, setValidationError] =
    useState<string | null>(null);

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
    }));
  }, [initialData]);

  /* =====================================================
     EXISTING PROFILE PHOTO
  ===================================================== */

  useEffect(() => {
    /*
     * Existing profile photo URLs are controlled by the parent.
     * Do not create object URLs for existing strings here.
     */
  }, []);

  /* =====================================================
     CLEANUP PREVIEW URL
  ===================================================== */

  useEffect(() => {
    return () => {
      if (profilePreview) {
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
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setValidationError(null);
  };

  /* =====================================================
     PROFILE PHOTO
  ===================================================== */

  const handleProfilePhoto = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setValidationError(
        "Only JPG, PNG and WEBP images are allowed."
      );

      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setValidationError(
        "Profile photo must not exceed 10 MB."
      );

      event.target.value = "";
      return;
    }

    setValidationError(null);

    setFormData((previous) => ({
      ...previous,
      profile_photo: file,
    }));

    if (profilePreview) {
      URL.revokeObjectURL(profilePreview);
    }

    const previewUrl = URL.createObjectURL(file);

    setProfilePreview(previewUrl);
  };

  /* =====================================================
     AGREEMENT CONTRACT
  ===================================================== */

  const handleAgreement = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!ALLOWED_PDF_TYPES.includes(file.type)) {
      setValidationError(
        "Only PDF files are allowed."
      );

      event.target.value = "";
      return;
    }

    if (file.size > MAX_PDF_SIZE) {
      setValidationError(
        "Agreement contract must not exceed 10 MB."
      );

      event.target.value = "";
      return;
    }

    setValidationError(null);

    setFormData((previous) => ({
      ...previous,
      agreement_contract: file,
    }));
  };

  /* =====================================================
     TOGGLE SERVICE
  ===================================================== */

  const toggleService = (
    serviceId: ClientServiceName
  ) => {
    setFormData((previous) => {
      const alreadySelected =
        previous.services.some(
          (service) =>
            service.service_name === serviceId
        );

      if (alreadySelected) {
        return {
          ...previous,
          services: previous.services.filter(
            (service) =>
              service.service_name !== serviceId
          ),
        };
      }

      let monthlyBudget = "";

      switch (serviceId) {
        case "META_ADS":
          monthlyBudget = previous.meta_ads_budget;
          break;

        case "GOOGLE_ADS":
          monthlyBudget = previous.google_ads_budget;
          break;

        case "WEBSITE_SALES":
          monthlyBudget = previous.website_sales_budget;
          break;

        case "ORGANIC_SOCIAL":
          monthlyBudget = previous.organic_social_budget;
          break;
      }

      return {
        ...previous,
        services: [
          ...previous.services,
          {
            service_name: serviceId,
            monthly_budget: monthlyBudget || "0",
          },
        ],
      };
    });
  };

  /* =====================================================
     SUBMIT
  ===================================================== */

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setValidationError(null);

    /* BUILD SERVICES PAYLOAD */

    const services = formData.services.map(
      (service) => {
        let monthlyBudget = "";

        switch (service.service_name) {
          case "META_ADS":
            monthlyBudget = formData.meta_ads_budget;
            break;

          case "GOOGLE_ADS":
            monthlyBudget = formData.google_ads_budget;
            break;

          case "WEBSITE_SALES":
            monthlyBudget = formData.website_sales_budget;
            break;

          case "ORGANIC_SOCIAL":
            monthlyBudget = formData.organic_social_budget;
            break;
        }

        return {
          service_name: service.service_name,
          monthly_budget:
            monthlyBudget === ""
              ? 0
              : Number(monthlyBudget),
        };
      }
    );

    /* VALIDATE SERVICE NAME */

    const hasInvalidService = services.some(
      (service) => !service.service_name
    );

    if (hasInvalidService) {
      setValidationError(
        "Service name is required."
      );
      return;
    }

    /* VALIDATE BUDGET */

    const hasInvalidBudget = services.some(
      (service) =>
        Number.isNaN(service.monthly_budget) ||
        service.monthly_budget < 0
    );

    if (hasInvalidBudget) {
      setValidationError(
        "Monthly service budget must be a valid number."
      );
      return;
    }

    /* SUBMIT PAYLOAD */

    const payload = {
      ...formData,

      name: formData.name.trim(),
      email: formData.email.trim(),
      login_id: formData.login_id.trim(),

      monthly_service_fee:
        Number(formData.monthly_service_fee),

      services,
    };

    onSubmit?.(payload);
  };

  /* =====================================================
     SELECTED SERVICES
  ===================================================== */

  const isServiceSelected = (
    serviceId: ClientServiceName
  ) => {
    return formData.services.some(
      (service) =>
        service.service_name === serviceId
    );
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
                <UserRound size={21} strokeWidth={1.8} />
              ) : (
                <Building2 size={21} strokeWidth={1.8} />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-lg">
                {isEditMode ? "Edit Client" : "Add New Client"}
              </h2>

              <p className="mt-1 text-[10px] leading-relaxed text-slate-500 sm:text-xs">
                {isEditMode
                  ? "Update the client profile, services, budgets and agreement record."
                  : "Create the client profile, services, budgets and agreement record."}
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

              {/* CLIENT INFORMATION */}

              <FormSection
                title="Client Information"
                description="Enter the basic details and login credentials."
                icon={<UserRound size={15} />}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <FormField
                    label="Client name"
                    name="name"
                    placeholder="Enter client name"
                    value={formData.name}
                    onChange={handleChange}
                    icon={<UserRound size={16} />}
                  />

                  <FormField
                    label="Client email"
                    name="email"
                    type="email"
                    placeholder="Enter client email"
                    value={formData.email}
                    onChange={handleChange}
                    icon={<Mail size={16} />}
                  />

                  <FormField
                    label="Client login ID"
                    name="login_id"
                    placeholder="Enter login ID"
                    value={formData.login_id}
                    onChange={handleChange}
                    icon={<UserRound size={16} />}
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
                  />

                </div>

                <FormField
                  label="Monthly service fee"
                  name="monthly_service_fee"
                  type="number"
                  placeholder="25000"
                  value={formData.monthly_service_fee}
                  onChange={handleChange}
                  icon={<Wallet size={16} />}
                />
              </FormSection>

              {/* PROFILE PHOTO */}

              <FormSection
                title="Profile Photo"
                description="Upload a client profile image."
                icon={<ImageIcon size={15} />}
              >
                <div className="flex flex-col gap-3 rounded-xl border border-dashed border-indigo-200 bg-indigo-50/30 p-3 sm:flex-row sm:items-center">

                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-indigo-100 bg-white text-slate-400 shadow-sm">
                    {profilePreview ? (
                      <img
                        src={profilePreview}
                        alt="Profile preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon size={23} strokeWidth={1.5} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-slate-700">
                      {formData.profile_photo?.name || "Upload profile photo"}
                    </p>

                    <p className="mt-1 text-[9px] leading-relaxed text-slate-400">
                      JPG, PNG or WebP format. Maximum file size 10 MB.
                    </p>
                  </div>

                  <label className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-white px-3 text-[10px] font-semibold text-[#2E3192] shadow-sm transition-all hover:border-indigo-300 hover:bg-indigo-50">
                    <Upload size={14} />
                    Choose Photo

                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={handleProfilePhoto}
                      className="hidden"
                    />
                  </label>

                </div>
              </FormSection>

              {/* ONLINE PRESENCE */}

              <FormSection
                title="Online Presence"
                description="Add the client's website and social media links."
                icon={<Globe size={15} />}
              >
                <FormField
                  label="Website URL"
                  name="website_url"
                  placeholder="https://example.com"
                  value={formData.website_url}
                  onChange={handleChange}
                  icon={<Globe size={16} />}
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <FormField
                    label="Instagram URL"
                    name="instagram_url"
                    placeholder="https://instagram.com/..."
                    value={formData.instagram_url}
                    onChange={handleChange}
                    icon={<FaInstagram size={16} />}
                  />

                  <FormField
                    label="Facebook URL"
                    name="facebook_url"
                    placeholder="https://facebook.com/..."
                    value={formData.facebook_url}
                    onChange={handleChange}
                    icon={<FaFacebook size={16} />}
                  />

                  <FormField
                    label="LinkedIn URL"
                    name="linkedin_url"
                    placeholder="https://linkedin.com/..."
                    value={formData.linkedin_url}
                    onChange={handleChange}
                    icon={<FaLinkedin size={16} />}
                  />

                  <FormField
                    label="YouTube URL"
                    name="youtube_url"
                    placeholder="https://youtube.com/@..."
                    value={formData.youtube_url}
                    onChange={handleChange}
                    icon={<FaYoutube size={16} />}
                  />

                </div>
              </FormSection>

              {/* AGREEMENT */}

              <FormSection
                title="Agreement / Contract"
                description="Upload the client's agreement document."
                icon={<FileText size={15} />}
              >
                <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3 sm:flex-row sm:items-center">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-[#2E3192]">
                    <FileText size={19} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold text-slate-700">
                      {formData.agreement_contract?.name || "No agreement selected"}
                    </p>

                    <p className="mt-1 text-[9px] text-slate-400">
                      PDF only · Maximum 10 MB
                    </p>
                  </div>

                  <label className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-[10px] font-semibold text-slate-600 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]">
                    <Upload size={14} />
                    Choose PDF

                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={handleAgreement}
                      className="hidden"
                    />
                  </label>

                </div>
              </FormSection>

              {/* SERVICES */}

              <FormSection
                title="Client Services"
                description="Select the services assigned to this client."
                icon={<BriefcaseBusiness size={15} />}
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">

                  {serviceOptions.map((service) => {
                    const isSelected = isServiceSelected(service.id);

                    return (
                      <button
                        key={service.id}
                        type="button"
                        disabled={isLoading}
                        onClick={() => toggleService(service.id)}
                        className={`group flex min-w-0 items-start gap-3 rounded-xl border p-3 text-left transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
                          isSelected
                            ? "border-[#B9BAFF] bg-indigo-50/70 shadow-[0_2px_8px_rgba(46,49,146,0.06)]"
                            : "border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50/70"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border transition-all ${
                            isSelected
                              ? "border-[#2E3192] bg-[#2E3192] text-white"
                              : "border-slate-300 bg-white text-transparent group-hover:border-indigo-300"
                          }`}
                        >
                          {isSelected && (
                            <Check size={12} strokeWidth={3} />
                          )}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block text-[11px] font-semibold text-slate-800">
                            {service.label}
                          </span>

                          <span className="mt-1 block text-[9px] leading-relaxed text-slate-400">
                            {service.description}
                          </span>
                        </span>
                      </button>
                    );
                  })}

                </div>
              </FormSection>

              {/* SERVICE BUDGETS */}

              {formData.services.length > 0 && (
                <FormSection
                  title="Monthly Service Budgets"
                  description="Set the monthly budget for each selected service."
                  icon={<Wallet size={15} />}
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                    {isServiceSelected("META_ADS") && (
                      <FormField
                        label="Meta Ads budget"
                        name="meta_ads_budget"
                        type="number"
                        placeholder="50000"
                        value={formData.meta_ads_budget}
                        onChange={handleChange}
                        icon={<Wallet size={16} />}
                      />
                    )}

                    {isServiceSelected("GOOGLE_ADS") && (
                      <FormField
                        label="Google Ads budget"
                        name="google_ads_budget"
                        type="number"
                        placeholder="50000"
                        value={formData.google_ads_budget}
                        onChange={handleChange}
                        icon={<Wallet size={16} />}
                      />
                    )}

                    {isServiceSelected("WEBSITE_SALES") && (
                      <FormField
                        label="Website Sales budget"
                        name="website_sales_budget"
                        type="number"
                        placeholder="50000"
                        value={formData.website_sales_budget}
                        onChange={handleChange}
                        icon={<Wallet size={16} />}
                      />
                    )}

                    {isServiceSelected("ORGANIC_SOCIAL") && (
                      <FormField
                        label="Organic Social budget"
                        name="organic_social_budget"
                        type="number"
                        placeholder="25000"
                        value={formData.organic_social_budget}
                        onChange={handleChange}
                        icon={<Wallet size={16} />}
                      />
                    )}

                  </div>
                </FormSection>
              )}

              {/* INFORMATION */}

              <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 to-blue-50/50 px-3.5 py-3">

                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
                  <Info size={16} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-[#2E3192] sm:text-[11px]">
                    Client information
                  </p>

                  <p className="mt-1 text-[9px] leading-relaxed text-slate-500 sm:text-[10px]">
                    {isEditMode
                      ? "Update the required client details. Leave the password empty if you do not want to change it."
                      : "Please review the client details, selected services and monthly budgets before saving."}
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
                    ? "Update Client"
                    : "Create Client"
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
          onChange={onChange}
          className={`h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/50 text-[11px] font-medium text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 ${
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
