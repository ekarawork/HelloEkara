"use client";

import { useState } from "react";
import { Poppins } from "next/font/google";

import {
  EllipsisVertical,
  Mail,
  Layers3,
  Wallet,
} from "lucide-react";

import { Client } from "@/src/types/admin/client.types";
import ClientActionMenu from "@/src/components/admin/client/ClientActionMenu";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

interface ClientTableProps {
  clients: Client[];
  onView?: (client: Client) => void;
  onViewPortal?: (client: Client) => void;
  onEdit?: (client: Client) => void;
  onDisable?: (client: Client) => void;
  onDelete?: (client: Client) => void;
  onRemindPayment?: (client: Client) => void;
}

export default function ClientTable({
  clients,
  onView,
  onViewPortal,
  onEdit,
  onDisable,
  onDelete,
  onRemindPayment,
}: ClientTableProps) {
  const [openMenu, setOpenMenu] = useState<
    string | number | null
  >(null);

  // Client Name
  const getClientName = (client: Client): string => {
    return client.name?.trim() || "Unnamed Client";
  };

  // Client Initials
  const getInitials = (client: Client): string => {
    const name = getClientName(client);

    const words = name.split(/\s+/).filter(Boolean);

    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }

    return name.slice(0, 2).toUpperCase();
  };

  // Monthly Service Fee
  const getMonthlyFee = (client: Client): string => {
    const fee = Number(client.monthly_service_fee || 0);

    return `₹${fee.toLocaleString("en-IN")}`;
  };

  // Services
  const getServices = (client: Client): string[] => {
    return (
      client.clientServices?.map(
        (service) => service.service_name
      ) || []
    );
  };

  // Action Menu
  const handleMenuToggle = (
    clientId: string | number
  ) => {
    setOpenMenu((current) =>
      current === clientId ? null : clientId
    );
  };

  return (
    <section
className={`${poppins.className} relative mt-3 w-full`}
    >
      {/* CLIENT CARDS */}
      {clients.length > 0 ? (
<div className="relative grid grid-cols-1 gap-4 px-0 pb-4 pt-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {clients.map((client) => {
            const clientId = client.uuid || client.id;
            const clientName = getClientName(client);
            const services = getServices(client);

            const isActive = client.status === "ACTIVE";
            const isMenuOpen = openMenu === clientId;

            return (
              <article
                key={clientId}
                className={`relative flex flex-col rounded-[20px] border border-[#E7E5ED] bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.06)] transition-all duration-200 ${
                  isMenuOpen
                    ? "z-30"
                    : "z-0 hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(15,23,42,0.10)]"
                }`}
              >
                {/* ACTION MENU */}
                <div className="absolute right-3 top-3 z-20">
                  <button
                    type="button"
                    onClick={() =>
                      handleMenuToggle(clientId)
                    }
                    aria-label={`Actions for ${clientName}`}
                    aria-expanded={isMenuOpen}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                      isMenuOpen
                        ? "bg-[#F0F0FF] text-[#2E3192]"
                        : "text-[#777985] hover:bg-[#F0F0FF] hover:text-[#2E3192]"
                    }`}
                  >
                    <EllipsisVertical
                      size={19}
                      strokeWidth={2}
                    />
                  </button>

                  {isMenuOpen && (
                    <ClientActionMenu
                      client={client}
                      onView={onView}
                      onViewPortal={onViewPortal}
                      onEdit={onEdit}
                      onDisable={onDisable}
                      onDelete={onDelete}
                      onRemindPayment={onRemindPayment}
                      onClose={() => setOpenMenu(null)}
                    />
                  )}
                </div>

                {/* CLIENT PROFILE */}
                <div className="flex flex-col items-center pt-3 text-center">
                  {/* Profile Photo */}
                  <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[#F0F0FF] bg-[#E7E6FF] text-xl font-semibold text-[#2E3192]">
                    {client.profile_photo ? (
                      <img
                        src={client.profile_photo}
                        alt={clientName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      getInitials(client)
                    )}
                  </div>

                  {/* Client Name */}
                  <h3 className="mt-3 w-full break-words text-[15px] font-semibold leading-6 text-[#24242E]">
                    {clientName}
                  </h3>

                  {/* Client Status */}
                  <span
                    className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wide ${
                      isActive
                        ? "bg-[#E7F5ED] text-[#16804A]"
                        : client.status === "INACTIVE"
                          ? "bg-[#FCE8EB] text-[#C43D50]"
                          : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isActive
                          ? "bg-[#16A05A]"
                          : client.status === "INACTIVE"
                            ? "bg-[#DC5265]"
                            : "bg-slate-400"
                      }`}
                    />

                    {isActive
                      ? "Enabled"
                      : client.status === "INACTIVE"
                        ? "Disabled"
                        : "Unknown"}
                  </span>
                </div>

                {/* CONTACT DETAILS */}
                <div className="mt-5 rounded-xl bg-[#F5F5F7] px-3 py-3">
                  <div className="flex items-center gap-2.5">
                    <Mail
                      size={15}
                      strokeWidth={1.8}
                      className="shrink-0 text-[#777985]"
                    />

                    <span
                      title={client.email || ""}
                      className="min-w-0 truncate text-[11px] font-medium text-[#52525E]"
                    >
                      {client.email || "No email"}
                    </span>
                  </div>
                </div>

                {/* SERVICES & MONTHLY FEE */}
                <div className="mt-2 flex flex-1 flex-col rounded-xl bg-[#F0F0FF] px-3 py-3">
                  {/* Services */}
                  <div className="flex items-start gap-2.5">
                    <Layers3
                      size={15}
                      strokeWidth={1.8}
                      className="mt-0.5 shrink-0 text-[#6260A5]"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-medium text-[#777599]">
                        Services
                      </p>

                      {services.length > 0 ? (
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {services.map(
                            (service, index) => (
                              <span
                                key={`${service}-${index}`}
                                className="rounded-md bg-white px-2 py-1 text-[10px] font-medium text-[#2E3192]"
                              >
                                {service}
                              </span>
                            )
                          )}
                        </div>
                      ) : (
                        <p className="mt-1 text-[11px] text-[#777599]">
                          No services
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="my-3 h-px bg-[#DCDCF0]" />

                  {/* Monthly Fee */}
                  <div className="flex items-center gap-2.5">
                    <Wallet
                      size={15}
                      strokeWidth={1.8}
                      className="shrink-0 text-[#6260A5]"
                    />

                    <div className="flex flex-1 items-center justify-between gap-2">
                      <span className="text-[10px] font-medium text-[#777599]">
                        Monthly Fee
                      </span>

                      <span className="text-[13px] font-semibold text-[#2E3192]">
                        {getMonthlyFee(client)}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* EMPTY STATE */
        <div className="relative rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F0F0FF]">
            <Layers3
              size={24}
              className="text-[#2E3192]"
            />
          </div>

          <p className="mt-4 text-sm font-semibold text-slate-700">
            No clients found
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Try changing your search or filter.
          </p>
        </div>
      )}
    </section>
  );
}