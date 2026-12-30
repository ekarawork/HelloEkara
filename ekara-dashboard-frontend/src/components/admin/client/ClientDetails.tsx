
"use client";

import type { ReactNode } from "react";

import {
  Mail,
  User,
  LogIn,
  Globe,
  FileText,
  BriefcaseBusiness,
  Wallet,
  Link2,
  CheckCircle2,
  Clock3,
  Info,
} from "lucide-react";

import {
  FaInstagram,
  FaFacebook,
  FaLinkedin,
  FaYoutube,
} from "react-icons/fa";

import { Poppins } from "next/font/google";

import { Client } from "@/src/types/admin/client.types";
import { clientApi } from "@/src/api/admin/client.api";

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

interface ClientDetailsProps {
  client: Client;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function ClientDetails({
  client,
}: ClientDetailsProps) {

  /* STATUS */

  const isActive = client.status === "ACTIVE";

  /* CLIENT INITIALS */

  const getClientInitials = (): string => {
    const words = (client.name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }

    return (client.name || "CL")
      .slice(0, 2)
      .toUpperCase();
  };

  /* FORMAT CURRENCY */

  const formatCurrency = (
    value: number | string | null | undefined
  ): string => {
    const number = Number(value || 0);

    if (!Number.isFinite(number)) return "₹0";

    return `₹${number.toLocaleString("en-IN")}`;
  };

  /* VIEW AGREEMENT */

  const handleViewAgreement = async () => {
    if (!client.uuid) {
      return;
    }

    try {
      const responseBlob = await clientApi.getClientAgreement(
        client.uuid
      );

      const pdfBlob = new Blob([responseBlob], {
        type: "application/pdf",
      });

      const pdfUrl = URL.createObjectURL(pdfBlob);

      window.open(
        pdfUrl,
        "_blank",
        "noopener,noreferrer"
      );

      setTimeout(() => {
        URL.revokeObjectURL(pdfUrl);
      }, 5 * 60 * 1000);

    } catch (error) {
      console.error("Failed to open agreement:", error);
    }
  };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
   <div
  className={`
    ${poppins.className}
    task-scroll
    box-border
    w-full min-w-0 max-w-full
    space-y-5
    overflow-x-clip
    overflow-y-auto
  `}
>

      {/* =====================================================
          CLIENT PROFILE HEADER
      ===================================================== */}

      <div
        className="
          relative box-border
          w-full min-w-0 max-w-full
          overflow-hidden
          rounded-2xl
          border border-indigo-100
          bg-gradient-to-br
          from-indigo-50/80 via-white to-blue-50/60
          p-3
          sm:p-5
        "
      >

        <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-indigo-100/60 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-blue-100/50 blur-3xl" />

        <div className="relative flex w-full min-w-0 items-center gap-3">

          {/* PROFILE PHOTO */}

          <div className="
            flex h-12 w-12 shrink-0
            items-center justify-center
            overflow-hidden
            rounded-xl
            border border-indigo-100
            bg-white
            text-sm font-bold
            text-[#2E3192]
            shadow-sm
            sm:h-14 sm:w-14
          ">
            {client.profile_photo ? (
              <img
                src={client.profile_photo}
                alt={client.name}
                className="h-full w-full object-cover"
              />
            ) : (
              getClientInitials()
            )}
          </div>

          {/* CLIENT DETAILS */}

          <div className="min-w-0 flex-1">

            <h3 className="break-words text-sm font-bold text-slate-900 sm:text-base">
              {client.name}
            </h3>

            <p className="mt-1 break-all text-[10px] font-medium text-slate-500 sm:text-[11px]">
              {client.email}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-1.5">

              <span
                className={`
                  inline-flex items-center gap-1.5
                  rounded-full
                  px-2.5 py-1
                  text-[10px] font-semibold
                  ${
                    isActive
                      ? "bg-[#F0F0FF] text-[#2E3192]"
                      : "bg-slate-100 text-slate-500"
                  }
                `}
              >
                <span
                  className={`
                    h-1.5 w-1.5 rounded-full
                    ${isActive ? "bg-[#2E3192]" : "bg-slate-400"}
                  `}
                />
                {isActive ? "Active" : "Inactive"}
              </span>

              <span className="text-[10px] font-medium text-slate-400">
                Client Profile
              </span>

            </div>

          </div>

          {/* HEADER ICON */}

          <div className="
            hidden h-10 w-10 shrink-0
            items-center justify-center
            rounded-xl border border-indigo-100
            bg-white/80
            text-[#2E3192]
            shadow-sm
            sm:flex
          ">
            <User size={19} strokeWidth={1.8} />
          </div>

        </div>

      </div>

      {/* =====================================================
          BASIC INFORMATION
      ===================================================== */}

      <DetailSection
        title="Basic Information"
        icon={<User size={16} />}
      >

        <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

          <DetailItem
            icon={<User size={16} />}
            label="Client Name"
            value={client.name || "Not available"}
          />

          <DetailItem
            icon={<Mail size={16} />}
            label="Email Address"
            value={client.email || "Not available"}
          />

          <DetailItem
            icon={<LogIn size={16} />}
            label="Login ID"
            value={client.login_id || "Not available"}
          />

          <DetailItem
            icon={<Wallet size={16} />}
            label="Monthly Service Fee"
            value={formatCurrency(client.monthly_service_fee)}
            valueColor="text-[#2E3192]"
          />

        </div>

      </DetailSection>

      {/* =====================================================
          ASSIGNED SERVICES
      ===================================================== */}

      <DetailSection
        title="Assigned Services"
        icon={<BriefcaseBusiness size={16} />}
      >

        {client.clientServices?.length > 0 ? (

          <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

            {client.clientServices.map((service) => (

              <div
                key={service.uuid}
                className="
                  group box-border
                  flex w-full min-w-0
                  items-center gap-3
                  overflow-hidden
                  rounded-xl
                  border border-slate-200/80
                  bg-white
                  p-3
                  transition-all duration-200
                  hover:-translate-y-0.5
                  hover:border-indigo-100
                  hover:bg-indigo-50/30
                  hover:shadow-[0_5px_16px_rgba(46,49,146,0.06)]
                "
              >

                <div className="
                  flex h-9 w-9 shrink-0
                  items-center justify-center
                  rounded-lg
                  border border-indigo-100
                  bg-indigo-50
                  text-[#2E3192]
                ">
                  <BriefcaseBusiness size={17} />
                </div>

                <div className="min-w-0 flex-1">

                  <p
                    title={service.service_name}
                    className="break-words text-xs font-semibold text-slate-800"
                  >
                    {service.service_name}
                  </p>

                  <p className="mt-1 text-[10px] font-medium text-slate-400">
                    Monthly Budget
                  </p>

                </div>

                <div className="
                  shrink-0
                  rounded-lg
                  border border-indigo-100
                  bg-indigo-50
                  px-2.5 py-1.5
                  text-[11px] font-bold
                  text-[#2E3192]
                ">
                  {formatCurrency(service.monthly_budget)}
                </div>

              </div>

            ))}

          </div>

        ) : (

          <EmptyState
            icon={<BriefcaseBusiness size={19} />}
            message="No services assigned to this client."
          />

        )}

      </DetailSection>

      {/* =====================================================
          LINKS
      ===================================================== */}

      <DetailSection
        title="Links & Social Profiles"
        icon={<Link2 size={16} />}
      >

        <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

          <DetailItem
            icon={<Globe size={16} />}
            label="Website"
            value={client.website_url || "Not added"}
            href={client.website_url}
          />

          <DetailItem
            icon={<FaInstagram size={16} />}
            label="Instagram"
            value={client.instagram_url || "Not added"}
            href={client.instagram_url}
          />

          <DetailItem
            icon={<FaFacebook size={16} />}
            label="Facebook"
            value={client.facebook_url || "Not added"}
            href={client.facebook_url}
          />

          <DetailItem
            icon={<FaLinkedin size={16} />}
            label="LinkedIn"
            value={client.linkedin_url || "Not added"}
            href={client.linkedin_url}
          />

          <DetailItem
            icon={<FaYoutube size={16} />}
            label="YouTube"
            value={client.youtube_url || "Not added"}
            href={client.youtube_url}
          />

        </div>

      </DetailSection>

      {/* =====================================================
          AGREEMENT INFORMATION
      ===================================================== */}

      <DetailSection
        title="Agreement Information"
        icon={<FileText size={16} />}
      >

        {client.agreement_contract ? (

          <div className="
            flex w-full min-w-0
            flex-col gap-3
            rounded-xl
            border border-indigo-100
            bg-gradient-to-r from-indigo-50/70 to-white
            p-3
            sm:flex-row sm:items-center sm:justify-between
          ">

            <div className="flex min-w-0 items-center gap-3">

              <div className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-xl
                border border-indigo-100
                bg-white
                text-[#2E3192]
                shadow-sm
              ">
                <FileText size={19} />
              </div>

              <div className="min-w-0">

                <p className="text-xs font-semibold text-slate-800">
                  Agreement Contract
                </p>

                <p className="mt-1 text-[10px] text-slate-400">
                  PDF document uploaded
                </p>

              </div>

            </div>

            <button
              type="button"
              onClick={handleViewAgreement}
              className="
                inline-flex shrink-0
                items-center justify-center gap-2
                rounded-lg
                bg-gradient-to-r from-[#3739A8] to-[#2E3192]
                px-4 py-2.5
                text-[11px] font-semibold text-white
                shadow-sm shadow-indigo-200
                transition-all duration-200
                hover:-translate-y-0.5
                hover:shadow-md
                active:translate-y-0
              "
            >
              <FileText size={14} />
              View Agreement
            </button>

          </div>

        ) : (

          <EmptyState
            icon={<FileText size={19} />}
            message="No agreement contract uploaded."
          />

        )}

      </DetailSection>

    </div>
  );
}

/* =========================================================
   DETAIL SECTION
========================================================= */

function DetailSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="w-full min-w-0 max-w-full">

      {/* SECTION HEADING */}

      <div className="mb-3 flex min-w-0 items-center gap-2">

        <div className="
          flex h-7 w-7 shrink-0
          items-center justify-center
          rounded-lg
          bg-indigo-50
          text-[#2E3192]
        ">
          {icon}
        </div>

        <h4 className="
          min-w-0 break-words
          text-[11px] font-bold
          uppercase tracking-[0.07em]
          text-slate-600
        ">
          {title}
        </h4>

      </div>

      {/* SECTION CONTENT */}

      <div className="
        box-border
        w-full min-w-0 max-w-full
        rounded-2xl
        border border-slate-200/80
        bg-white
        p-2
        shadow-[0_2px_10px_rgba(15,23,42,0.025)]
        transition-all duration-200
        hover:border-indigo-100
        sm:p-3
      ">
        {children}
      </div>

    </section>
  );
}

/* =========================================================
   DETAIL ITEM
========================================================= */

function DetailItem({
  icon,
  label,
  value,
  href,
  valueColor,
}: {
  icon?: ReactNode;
  label: string;
  value: string;
  href?: string | null;
  valueColor?: string;
}) {

  const content = (
    <>
      {/* ICON */}

      {icon && (
        <div className="
          mt-0.5 flex h-8 w-8 shrink-0
          items-center justify-center
          rounded-lg
          border border-slate-100
          bg-white
          text-slate-400
          shadow-sm
          transition-colors duration-200
          group-hover:border-indigo-100
          group-hover:text-[#2E3192]
        ">
          {icon}
        </div>
      )}

      {/* CONTENT */}

      <div className="min-w-0 flex-1">

        <p className="text-[10px] font-medium text-slate-400">
          {label}
        </p>

        <p
          title={value}
          className={`
            mt-1
            text-xs font-semibold leading-5
            [overflow-wrap:anywhere]
            ${
              href
                ? "text-[#2E3192] group-hover:underline"
                : valueColor || "text-slate-700"
            }
          `}
        >
          {value}
        </p>

      </div>
    </>
  );

  const className = `
    group box-border
    flex w-full min-w-0 max-w-full
    items-start gap-2
    overflow-hidden
    rounded-xl
    border border-transparent
    bg-slate-50/70
    px-2.5 py-3
    transition-all duration-200
    hover:border-indigo-100
    hover:bg-indigo-50/40
    sm:gap-3 sm:px-3
  `;

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {content}
      </a>
    );
  }

  return (
    <div className={className}>
      {content}
    </div>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyState({
  icon,
  message,
}: {
  icon: ReactNode;
  message: string;
}) {
  return (
    <div className="
      flex w-full min-w-0
      flex-col items-center justify-center
      rounded-xl
      border border-dashed border-slate-200
      bg-slate-50/50
      px-3 py-8
      text-center
    ">

      <div className="
        mb-2 flex h-10 w-10
        items-center justify-center
        rounded-xl
        bg-white
        text-slate-400
        shadow-sm
      ">
        {icon}
      </div>

      <p className="text-xs font-medium text-slate-500">
        {message}
      </p>

    </div>
  );
}
