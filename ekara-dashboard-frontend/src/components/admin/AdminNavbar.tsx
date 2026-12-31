"use client";

import Image from "next/image";
import { Poppins } from "next/font/google";

import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  Download,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  UserRound,
  Users,
  WalletCards,
  X,
  Clock3,
  MessageSquareText,
  ChevronRight,
  StickyNote,
} from "lucide-react";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import useLogin from "@/src/hooks/admin/useLogin";
import useExport from "@/src/hooks/admin/useExport";

import { getUser } from "@/src/utils/storage";

import NotificationBell from "@/src/components/admin/notifications/NotificationBell";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   NAVIGATION ITEMS
========================================================= */

const navItems = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/admin/dashboard",
  },
  {
    label: "Notes",
    icon: StickyNote,
    href: "/admin/shared-notes",
  },
  {
    label: "Client",
    icon: Users,
    href: "/admin/client",
  },
  {
    label: "Performance",
    icon: BarChart3,
    href: "/admin/client-performance",
  },
  {
    label: "Employees",
    icon: UserRound,
    href: "/admin/employee",
  },
  {
    label: "Tasks",
    icon: ClipboardList,
    href: "/admin/tasks",
  },
  {
    label: "Employee Tasks",
    icon: ClipboardList,
    href: "/admin/employee-tasks",
  },
  {
    label: "Employee Leaves",
    icon: CalendarDays,
    href: "/admin/employee-leaves",
  },
  {
    label: "Attendance",
    icon: Clock3,
    href: "/admin/attendance",
  },
  {
    label: "Employee Performance",
    icon: BarChart3,
    href: "/admin/employee-Performance",
  },
  {
    label: "Payments",
    icon: WalletCards,
    href: "/admin/payments",
  },
  {
    label: "Client Reviews",
    icon: MessageSquareText,
    href: "/admin/client-reviews",
  },
  {
    label: "Social Calendar",
    icon: CalendarDays,
    href: "/admin/social-calendar",
  },
  {
    label: "Settings",
    icon: Settings,
    href: "/admin/settings",
  },
];

/* =========================================================
   COMPONENT
========================================================= */

export default function AdminNavbar() {
  const router = useRouter();
  const pathname = usePathname();

  const {
    logout,
    isLoading: isLoggingOut,
  } = useLogin();

  const {
    isExporting,
    handleExport,
  } = useExport();

  const [isMobileMenuOpen, setIsMobileMenuOpen] =
    useState(false);

  const [userName, setUserName] =
    useState("Admin");

  /* =======================================================
     USER INFORMATION
  ======================================================= */

  useEffect(() => {
    const user = getUser();

    if (user) {
      const fullName = [
        user.first_name,
        user.last_name,
      ]
        .filter(Boolean)
        .join(" ");

      if (fullName) {
        setUserName(fullName);
      }
    }
  }, []);

  /* =======================================================
     CLOSE MENU ON ROUTE CHANGE
  ======================================================= */

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  /* =======================================================
     BODY SCROLL
  ======================================================= */

  useEffect(() => {
    document.body.style.overflow =
      isMobileMenuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  /* =======================================================
     NAVIGATION
  ======================================================= */

  const handleNavigation = (href: string) => {
    setIsMobileMenuOpen(false);
    router.push(href);
  };

  /* =======================================================
     ACTIVE ITEM
  ======================================================= */

  const isItemActive = (href: string) => {
    return (
      pathname === href ||
      (
        href !== "/admin/dashboard" &&
        pathname.startsWith(`${href}/`)
      )
    );
  };

  /* =======================================================
     CURRENT PAGE
  ======================================================= */

  const currentPage =
    navItems.find((item) =>
      isItemActive(item.href)
    )?.label || "Dashboard";

  /* =======================================================
     LOGOUT
  ======================================================= */

  const handleLogout = async () => {
    setIsMobileMenuOpen(false);
    await logout();
  };

  /* =======================================================
     SIDEBAR CONTENT
  ======================================================= */

  const SidebarContent = ({
    mobile = false,
  }: {
    mobile?: boolean;
  }) => (
    <div
      className={`${poppins.className} flex h-full min-h-0 flex-col overflow-hidden bg-white`}
    >
      {/* LOGO */}

      <div
        className={`flex h-[76px] shrink-0 items-center border-b border-slate-100 transition-all duration-300 ${
          mobile
            ? "justify-between px-5"
            : "justify-center px-2 group-hover/sidebar:justify-start group-hover/sidebar:px-5"
        }`}
      >
        <div className="flex min-w-0 items-center">
          <Image
            src="/assets/images/logo.png"
            alt="Ekara Logo"
            width={200}
            height={70}
            priority
            className={`h-auto max-h-14 w-[60px] shrink-0 object-contain object-left transition-all duration-300 ${
              mobile
                ? "w-[180px]"
                : "group-hover/sidebar:w-[180px]"
            }`}
          />
        </div>

        {mobile && (
          <button
            type="button"
            onClick={() =>
              setIsMobileMenuOpen(false)
            }
            aria-label="Close navigation menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={19} />
          </button>
        )}
      </div>

      {/* NAVIGATION */}

      <div
        className={`task-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden scroll-smooth ${
          mobile
            ? "px-4 py-7"
            : "px-2 py-7 group-hover/sidebar:px-4"
        }`}
      >
        <p
          className={`mb-3 whitespace-nowrap px-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 transition-all duration-200 ${
            mobile
              ? "block"
              : "hidden group-hover/sidebar:block"
          }`}
        >
          Main Menu
        </p>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = isItemActive(item.href);

            return (
              <button
                key={item.href}
                type="button"
                title={!mobile ? item.label : undefined}
                aria-current={
                  isActive ? "page" : undefined
                }
                onClick={() =>
                  handleNavigation(item.href)
                }
                className={`group/item relative flex h-12 w-full shrink-0 items-center rounded-xl text-left transition-all duration-200 ${
                  mobile
                    ? "justify-start gap-3 px-3.5"
                    : "justify-center px-0 group-hover/sidebar:justify-start group-hover/sidebar:gap-3 group-hover/sidebar:px-3"
                } ${
                  isActive
                    ? "bg-[#2E3192] text-white shadow-md shadow-indigo-200"
                    : "text-slate-500 hover:bg-indigo-50 hover:text-[#2E3192]"
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    isActive
                      ? "bg-white/15 text-white"
                      : "bg-slate-50 text-slate-500 group-hover/item:bg-white group-hover/item:text-[#2E3192]"
                  }`}
                >
                  <Icon
                    size={19}
                    strokeWidth={1.9}
                  />
                </div>

                <span
                  className={`whitespace-nowrap text-left text-[13px] font-semibold transition-all duration-200 ${
                    mobile
                      ? "flex-1 opacity-100"
                      : "hidden group-hover/sidebar:block group-hover/sidebar:flex-1"
                  }`}
                >
                  {item.label}
                </span>

                {isActive && (
                  <ChevronRight
                    size={16}
                    strokeWidth={2.2}
                    className={`shrink-0 text-white/80 ${
                      mobile
                        ? "block"
                        : "hidden group-hover/sidebar:block"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* LOGOUT */}

      <div
        className={`shrink-0 border-t border-slate-100 ${
          mobile
            ? "p-4"
            : "p-2 group-hover/sidebar:p-4"
        }`}
      >
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          title={!mobile ? "Sign Out" : undefined}
          className={`flex h-12 w-full items-center rounded-xl border border-red-100 bg-red-50/50 text-red-500 transition-all duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60 ${
            mobile
              ? "justify-start gap-3 px-3.5"
              : "justify-center px-0 group-hover/sidebar:justify-start group-hover/sidebar:gap-3 group-hover/sidebar:px-3"
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-red-500 shadow-sm">
            {isLoggingOut ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-200 border-t-red-500" />
            ) : (
              <LogOut size={17} />
            )}
          </div>

          <span
            className={`whitespace-nowrap text-[13px] font-semibold ${
              mobile
                ? "block"
                : "hidden group-hover/sidebar:block"
            }`}
          >
            {isLoggingOut
              ? "Signing out..."
              : "Sign Out"}
          </span>
        </button>

        <p
          className={`mt-3 whitespace-nowrap text-center text-[10px] font-medium text-slate-300 ${
            mobile
              ? "block"
              : "hidden group-hover/sidebar:block"
          }`}
        >
          © {new Date().getFullYear()} Ekara
        </p>
      </div>
    </div>
  );

  /* =======================================================
   HEADER ACTIONS
======================================================= */

const HeaderActions = ({
  mobile = false,
}: {
  mobile?: boolean;
}) => (
  <div className="flex shrink-0 items-center gap-2">

    {/* NOTIFICATIONS */}

    <NotificationBell />

    {/* EXPORT */}

    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-label="Export"
      title={isExporting ? "Exporting..." : "Export"}
      className={`
        flex shrink-0 items-center justify-center
        rounded-lg border border-slate-200
        bg-white text-slate-700
        transition hover:bg-slate-50
        disabled:cursor-not-allowed disabled:opacity-60
        ${mobile ? "h-8 w-8" : "h-9 w-9"}
      `}
    >
      {isExporting ? (
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700" />
      ) : (
        <Download size={15} strokeWidth={1.8} />
      )}
    </button>

    {/* PROFILE */}

    <div
      title={userName}
      className={`
        flex shrink-0 items-center justify-center
        rounded-xl bg-indigo-50
        font-bold text-[#2E3192]
        ${mobile ? "h-8 w-8 text-xs" : "h-9 w-9 text-sm"}
      `}
    >
      {userName.charAt(0).toUpperCase()}
    </div>

  </div>
);

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <>
      {/* DESKTOP COLLAPSIBLE SIDEBAR */}

      <aside
className={`${poppins.className} peer group/sidebar fixed inset-y-0 left-0 z-40 hidden w-[72px] overflow-hidden border-r border-slate-200/80 bg-white shadow-[4px_0_24px_rgba(15,23,42,0.04)] transition-[width] duration-300 ease-in-out hover:w-[260px] lg:block`}
      >
        <SidebarContent />
      </aside>

{/* =================================================
    DESKTOP TOP HEADER
================================================= */}

<header
  className={`
    ${poppins.className}
    sticky top-0 z-30
    hidden h-[76px]
    items-center justify-between
    border-b border-slate-200
    bg-white px-5 shadow-sm
    transition-[margin] duration-300 ease-in-out
    lg:ml-[72px] lg:flex
    peer-hover:ml-[260px]
    xl:px-7
  `}
>
  {/* WELCOME + CURRENT PAGE */}

  <div className="min-w-0">
    <p className="truncate text-xs font-medium text-slate-400">
      Welcome back, {userName}
    </p>

    <h1 className="mt-0.5 truncate text-xl font-bold tracking-tight text-slate-900">
      {currentPage}
    </h1>
  </div>

  {/* HEADER ACTIONS */}

  <HeaderActions />
</header>

      {/* MOBILE AND TABLET HEADER */}

{/* =================================================
    MOBILE AND TABLET HEADER
================================================= */}

<header
  className={`
    ${poppins.className}
    sticky top-0 z-40
    flex h-[64px]
    items-center justify-between
    border-b border-slate-200
    bg-white px-3 shadow-sm
    sm:px-6 lg:hidden
  `}
>
  <div className="flex min-w-0 items-center gap-2.5">

    {/* MENU BUTTON */}

    <button
      type="button"
      onClick={() => setIsMobileMenuOpen(true)}
      aria-label="Open navigation menu"
      aria-expanded={isMobileMenuOpen}
      className="
        flex h-9 w-9 shrink-0
        items-center justify-center
        rounded-xl border border-slate-200
        bg-white text-slate-700
        transition hover:bg-slate-50
        active:scale-95
      "
    >
      <Menu size={19} />
    </button>

    {/* WELCOME + CURRENT PAGE */}

    <div className="min-w-0">
      <p className="truncate text-[10px] font-medium text-slate-400">
        Welcome back, {userName}
      </p>

      <h1 className="truncate text-base font-bold tracking-tight text-slate-900">
        {currentPage}
      </h1>
    </div>

  </div>

  {/* HEADER ACTIONS */}

  <HeaderActions mobile />
</header>

      {/* MOBILE / TABLET SIDEBAR OVERLAY */}

      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[2px] lg:hidden"
          onClick={() =>
            setIsMobileMenuOpen(false)
          }
        >
          <aside
            className="absolute inset-y-0 left-0 w-[285px] max-w-[85vw] animate-in slide-in-from-left duration-200 sm:w-[300px]"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <SidebarContent mobile />
          </aside>
        </div>
      )}
    </>
  );
}