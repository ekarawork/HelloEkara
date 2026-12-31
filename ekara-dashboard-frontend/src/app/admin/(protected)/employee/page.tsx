
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  RotateCcw,
  Trash2,
  UsersRound,
  UserRound,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import AdminNavbar from "@/src/components/admin/AdminNavbar";

import EmployeeSearch from "@/src/components/admin/employee/EmployeeSearch";
import EmployeeTable from "@/src/components/admin/employee/EmployeeTable";
import EmployeeForm, {
  EmployeeFormData,
} from "@/src/components/admin/employee/EmployeeForm";
import EmployeeModal from "@/src/components/admin/employee/EmployeeModal";
import EmployeeSkeleton from "@/src/components/admin/employee/EmployeeSkeleton";
import EmployeeDetails from "@/src/components/admin/employee/EmployeeDetails";
import EmployeePagination from "@/src/components/admin/employee/EmployeePagination";
import EmployeeDeleteOtpModal from "@/src/components/admin/employee/EmployeeDeleteOtpModal";
import EmployeeTabs, {
  EmployeeTabType,
} from "@/src/components/admin/employee/EmployeeTabs";

import TeamsPage from "@/src/components/admin/teams/TeamsPage";

import useEmployee from "@/src/hooks/admin/useEmployee";

import {
  Employee,
  CreateEmployeePayload,
  UpdateEmployeePayload,
  EmployeeDeleteOtpPayload,
} from "@/src/types/admin/employee.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   ANIMATION VARIANTS
========================================================= */

const containerVariants: Variants = {
  hidden: {
    opacity: 0,
  },

  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
  },

  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: "easeOut",
    },
  },
};

const headerVariants: Variants = {
  hidden: {
    opacity: 0,
    y: -10,
  },

  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: "easeOut",
    },
  },
};

/* =========================================================
   PAGE
========================================================= */

export default function AdminEmployeePage() {

  /* ========================= Employee Form ========================= */

  const [
    isEmployeeFormOpen,
    setIsEmployeeFormOpen,
  ] = useState(false);

  const [
    isEditMode,
    setIsEditMode,
  ] = useState(false);

  const [
    selectedEmployee,
    setSelectedEmployee,
  ] = useState<Employee | null>(null);

  /* ========================= Employee List ========================= */

  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState("All");

  const [
    employees,
    setEmployees,
  ] = useState<Employee[]>([]);

  const [
    currentPage,
    setCurrentPage,
  ] = useState(1);

  const [pageSize] = useState(10);

  const [
    totalPages,
    setTotalPages,
  ] = useState(1);

  const [
    totalCount,
    setTotalCount,
  ] = useState(0);

  const [
    hasLoadedEmployees,
    setHasLoadedEmployees,
  ] = useState(false);

  /* ========================= Active Tab ========================= */

  const [activeTab, setActiveTab] =
    useState<EmployeeTabType>("employees");

  /* ========================= Employee Details ========================= */

  const [
    viewEmployee,
    setViewEmployee,
  ] = useState<Employee | null>(null);

  /* ========================= Employee Delete OTP ========================= */

  const [
    isDeleteOtpModalOpen,
    setIsDeleteOtpModalOpen,
  ] = useState(false);

  const [
    deleteTargetEmployee,
    setDeleteTargetEmployee,
  ] = useState<Employee | null>(null);

  const [
    isEmployeeDetailsOpen,
    setIsEmployeeDetailsOpen,
  ] = useState(false);

  /* ========================= Trash ========================= */

  const [
    trashEmployees,
    setTrashEmployees,
  ] = useState<Employee[]>([]);

  const [
    isTrashOpen,
    setIsTrashOpen,
  ] = useState(false);

  const [
    isTrashLoading,
    setIsTrashLoading,
  ] = useState(false);

  /* ========================= Trash Pagination ========================= */

  const [
    trashCurrentPage,
    setTrashCurrentPage,
  ] = useState(1);

  const [trashPageSize] = useState(10);

  const [
    trashTotalPages,
    setTrashTotalPages,
  ] = useState(1);

  const [
    trashTotalCount,
    setTrashTotalCount,
  ] = useState(0);

  /* ========================= Employee Hook ========================= */

  const {
    createEmployee,
    getEmployees,
    getEmployee,
    updateEmployee,
    updateEmployeeStatus,

    // Employee Delete OTP
    startEmployeeDeleteOtp,
    resendEmployeeDeleteOtp,
    deleteEmployee,

    getTrashEmployees,
    restoreEmployee,
    forceDeleteEmployee,

    isLoading,
    error,
    clearError,
  } = useEmployee();

  /* ========================= Load Employees ========================= */

  const loadEmployees = useCallback(async () => {
    const data = await getEmployees({
      page: currentPage,
      limit: pageSize,
      search: search.trim() || undefined,
      status:
        filter !== "All"
          ? filter === "Active"
            ? "ACTIVE"
            : "INACTIVE"
          : undefined,
    });

    if (data) {
      setEmployees(data.rows);

      setTotalPages(data.totalPages);

      setTotalCount(data.count);
    }

    setHasLoadedEmployees(true);
  }, [
    getEmployees,
    currentPage,
    pageSize,
    search,
    filter,
  ]);

  /* ========================= Initial Load ========================= */

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  /* ========================= Add Employee ========================= */

  const handleAddEmployee = useCallback(() => {
    clearError();

    setSelectedEmployee(null);

    setIsEditMode(false);

    setIsEmployeeFormOpen(true);
  }, [clearError]);

  /* ========================= Load Trash Employees ========================= */

  const loadTrashEmployees = useCallback(
    async (page = trashCurrentPage) => {
      setIsTrashLoading(true);

      try {
        const data = await getTrashEmployees({
          page,
          limit: trashPageSize,
        });

        if (data) {
          setTrashEmployees(data.rows);

          setTrashTotalPages(data.totalPages);

          setTrashTotalCount(data.count);
        }
      } finally {
        setIsTrashLoading(false);
      }
    },
    [
      getTrashEmployees,
      trashCurrentPage,
      trashPageSize,
    ]
  );

  /* ========================= View Trash ========================= */

  const handleViewTrash = useCallback(() => {
    setTrashCurrentPage(1);
    setIsTrashOpen(true);
  }, []);

  /* ========================= Trash Load Effect ========================= */

  useEffect(() => {
    if (!isTrashOpen) {
      return;
    }

    loadTrashEmployees();
  }, [
    isTrashOpen,
    trashCurrentPage,
    loadTrashEmployees,
  ]);

  /* ========================= Restore Employee ========================= */

  const handleRestoreEmployee = useCallback(
    async (employee: Employee) => {
      if (!employee.uuid) {
        return;
      }

      const restoredEmployee = await restoreEmployee(
        employee.uuid
      );

      if (!restoredEmployee) {
        return;
      }

      /* Refresh normal employee list */

      await loadEmployees();

      /* If last item was removed from current trash page */

      if (
        trashEmployees.length === 1 &&
        trashCurrentPage > 1
      ) {
        setTrashCurrentPage((prev) => prev - 1);

        return;
      }

      /* Refresh current trash page */

      await loadTrashEmployees();
    },
    [
      restoreEmployee,
      loadEmployees,
      trashEmployees.length,
      trashCurrentPage,
      loadTrashEmployees,
    ]
  );

  /* ========================= Force Delete Employee ========================= */

  const handleForceDeleteEmployee = useCallback(
    async (employee: Employee) => {
      if (!employee.uuid) {
        return;
      }

      const deleted = await forceDeleteEmployee(
        employee.uuid
      );

      if (!deleted) {
        return;
      }

      /* If last item was removed from current trash page */

      if (
        trashEmployees.length === 1 &&
        trashCurrentPage > 1
      ) {
        setTrashCurrentPage((prev) => prev - 1);

        return;
      }

      /* Refresh current trash page */

      await loadTrashEmployees();
    },
    [
      forceDeleteEmployee,
      trashEmployees.length,
      trashCurrentPage,
      loadTrashEmployees,
    ]
  );

  /* ========================= Edit Employee ========================= */

  const handleEditEmployee = useCallback(
    async (employee: Employee) => {
      clearError();

      const uuid = employee.uuid;

      if (!uuid) {
        return;
      }

      /* Get latest employee details */

      const latestEmployee = await getEmployee(uuid);

      if (!latestEmployee) {
        return;
      }

      setSelectedEmployee(latestEmployee);

      setIsEditMode(true);

      setIsEmployeeFormOpen(true);
    },
    [
      clearError,
      getEmployee,
    ]
  );

  /* ========================= View Employee ========================= */

  const handleViewEmployee = useCallback(
    async (employee: Employee) => {
      clearError();

      if (!employee.uuid) {
        return;
      }

      const latestEmployee = await getEmployee(
        employee.uuid
      );

      if (!latestEmployee) {
        return;
      }

      setViewEmployee(latestEmployee);

      setIsEmployeeDetailsOpen(true);
    },
    [
      clearError,
      getEmployee,
    ]
  );

  /* ========================= Close Employee Details ========================= */

  const handleCloseEmployeeDetails = useCallback(() => {
    setIsEmployeeDetailsOpen(false);

    setViewEmployee(null);
  }, []);

  /* ========================= Toggle Employee Status ========================= */

  const handleToggleEmployeeStatus = useCallback(
    async (employee: Employee) => {
      if (!employee.uuid) {
        return;
      }

      const nextStatus =
        employee.status === "ACTIVE"
          ? "INACTIVE"
          : "ACTIVE";

      const updatedEmployee = await updateEmployeeStatus(
        employee.uuid,
        {
          status: nextStatus,
        }
      );

      if (!updatedEmployee) {
        return;
      }

      /* Refresh employee list */

      await loadEmployees();
    },
    [
      updateEmployeeStatus,
      loadEmployees,
    ]
  );

  /* ========================= Open Employee Delete OTP Modal ========================= */

  const handleDeleteEmployee = useCallback(
    (employee: Employee) => {
      if (!employee.uuid) {
        return;
      }

      setDeleteTargetEmployee(employee);

      setIsDeleteOtpModalOpen(true);
    },
    []
  );

  /* ========================= Start Employee Delete OTP ========================= */

  const handleStartDeleteOtp = useCallback(
    async (uuid: string) => {
      return await startEmployeeDeleteOtp(uuid);
    },
    [startEmployeeDeleteOtp]
  );

  /* ========================= Resend Employee Delete OTP ========================= */

  const handleResendDeleteOtp = useCallback(
    async (challengeToken: string) => {
      return await resendEmployeeDeleteOtp(
        challengeToken
      );
    },
    [resendEmployeeDeleteOtp]
  );

  /* ========================= Verify OTP And Delete Employee ========================= */

  const handleVerifyDeleteOtp = useCallback(
    async (
      uuid: string,
      payload: EmployeeDeleteOtpPayload
    ): Promise<boolean> => {
      const deleted = await deleteEmployee(
        uuid,
        payload
      );

      if (!deleted) {
        return false;
      }

      setIsDeleteOtpModalOpen(false);

      setDeleteTargetEmployee(null);

      await loadEmployees();

      return true;
    },
    [
      deleteEmployee,
      loadEmployees,
    ]
  );

  /* ========================= Close Employee Delete OTP Modal ========================= */

  const handleCloseDeleteOtpModal = useCallback(() => {
    setIsDeleteOtpModalOpen(false);

    setDeleteTargetEmployee(null);
  }, []);

  /* ========================= Close Employee Modal ========================= */

  const handleCloseEmployeeModal = useCallback(() => {
    clearError();

    setIsEmployeeFormOpen(false);

    setSelectedEmployee(null);

    setIsEditMode(false);
  }, [clearError]);

  /* ========================= Create Employee ========================= */

  const handleCreateEmployee = async (
    data: EmployeeFormData
  ) => {
    const payload: CreateEmployeePayload = {
      first_name: data.first_name.trim(),

      last_name: data.last_name.trim(),

      email: data.email.trim(),

      phone: data.phone.trim() || undefined,

      employee_code: data.employee_code.trim(),

      department: data.department.trim() || undefined,

      designation: data.designation.trim() || undefined,

      joining_date: data.joining_date || undefined,

      employment_type: data.employment_type,

      role: data.role.trim() || "EMPLOYEE",

      password: data.password,

      status: data.status,

      profile_image: data.profile_image || null,
    };

    const createdEmployee = await createEmployee(payload);

    if (!createdEmployee) {
      return;
    }

    setIsEmployeeFormOpen(false);

    setSelectedEmployee(null);

    setIsEditMode(false);

    await loadEmployees();
  };

  /* ========================= Update Employee ========================= */

  const handleUpdateEmployee = async (
    data: EmployeeFormData
  ) => {
    if (!selectedEmployee?.uuid) {
      return;
    }

    const payload: UpdateEmployeePayload = {
      first_name: data.first_name.trim(),

      last_name: data.last_name.trim(),

      email: data.email.trim(),

      phone: data.phone.trim(),

      employee_code: data.employee_code.trim(),

      department: data.department.trim(),

      designation: data.designation.trim(),

      joining_date: data.joining_date || undefined,

      employment_type: data.employment_type,

      role: data.role.trim() || "EMPLOYEE",

      status: data.status,

      profile_image: data.profile_image || null,
    };

    /* Only send password if user entered a new one */

    if (data.password.trim()) {
      payload.password = data.password.trim();
    }

    const updatedEmployee = await updateEmployee(
      selectedEmployee.uuid,
      payload
    );

    if (!updatedEmployee) {
      return;
    }

    /* Close edit modal */

    setIsEmployeeFormOpen(false);

    setSelectedEmployee(null);

    setIsEditMode(false);

    /* Reload employee list */

    await loadEmployees();
  };

  /* ========================= Form Submit ========================= */

  const handleEmployeeSubmit = async (
    data: EmployeeFormData
  ) => {
    if (isEditMode) {
      await handleUpdateEmployee(data);

      return;
    }

    await handleCreateEmployee(data);
  };

  /* ========================= Convert Employee -> Form Data ========================= */

  const getEditInitialData = useCallback(
    (
      employee: Employee
    ): Partial<EmployeeFormData> & {
      profile_image_url?: string | null;
    } => {
      return {
        first_name: employee.first_name || "",

        last_name: employee.last_name || "",

        email: employee.email || "",

        phone: employee.phone || "",

        employee_code: employee.employee_code || "",

        department: employee.department || "",

        designation: employee.designation || "",

        joining_date: employee.joining_date || "",

        employment_type: employee.employment_type,

        role: employee.role || "EMPLOYEE",

        /* Password intentionally empty during edit */

        password: "",

        status: employee.status,

        profile_image: null,

        profile_image_url: employee.profile_image || null,
      };
    },
    []
  );

  /* ========================= Search ========================= */

  const handleSearch = useCallback(
    (value: string) => {
      setSearch(value);

      setCurrentPage(1);
    },
    []
  );

  /* ========================= Filter ========================= */

  const handleFilterChange = useCallback(
    (value: string) => {
      setFilter(value);

      setCurrentPage(1);
    },
    []
  );

/* ========================= Clear Employee Filters ========================= */

const handleClearEmployees = useCallback(async () => {
  if (
    search === "" &&
    filter === "All" &&
    currentPage === 1
  ) {
    await loadEmployees();
    return;
  }

  setSearch("");

  setFilter("All");

  setCurrentPage(1);
}, [
  search,
  filter,
  currentPage,
  loadEmployees,
]);

  /* ========================= Refresh Employees ========================= */

/* ========================= Refresh Employees ========================= */

const handleRefresh = useCallback(async () => {
  // Already on default filters and first page
  if (
    search === "" &&
    filter === "All" &&
    currentPage === 1
  ) {
    await loadEmployees();
    return;
  }

  // Reset search
  setSearch("");

  // Reset filter
  setFilter("All");

  // Reset pagination
  setCurrentPage(1);

  // Existing useEffect will fetch fresh employees
}, [
  search,
  filter,
  currentPage,
  loadEmployees,
]);

  /* ========================= Open Teams Tab ========================= */

  const handleAddTeam = useCallback(() => {
    setActiveTab("teams");
  }, []);

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <ProtectedRoute
      allowedRoles={[
        "SUPER_ADMIN",
        "ADMIN",
      ]}
    >
      <div className={`${poppins.className} min-h-screen bg-[#F8FAFF]`}>

        {/* =================================================
            NAVBAR
        ================================================= */}

        <AdminNavbar />

        {/* =================================================
            MAIN CONTENT WRAPPER
        ================================================= */}

        <div className="w-full min-w-0 transition-[padding] duration-300 ease-in-out lg:pl-[72px] lg:peer-hover:pl-[260px]">

          {/* =================================================
              HEADER
          ================================================= */}

          <motion.header
            variants={headerVariants}
            initial="hidden"
            animate="visible"
            className="relative w-full overflow-hidden border-b border-slate-200/70 bg-white px-3 py-4 sm:px-4 lg:px-5 lg:py-5"
          >
            {/* Decorative Background */}

            <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-indigo-50/70 blur-2xl" />

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              {/* TITLE */}

              <div className="flex min-w-0 items-center gap-3">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                  <UsersRound size={21} strokeWidth={1.8} />
                </div>

                <div className="min-w-0">

                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Employees & Teams
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Manage employee profiles, team members and access.
                  </p>

                </div>
              </div>

              {/* HEADER INFO */}

              <div className="flex items-center gap-2 self-start rounded-xl border border-indigo-100 bg-indigo-50/60 px-3 py-2 sm:self-center">

                <UserRound
                  size={15}
                  className="text-[#2E3192]"
                />

                <span className="text-[10px] font-semibold text-[#2E3192] sm:text-xs">
                  Employee Management
                </span>

              </div>

            </div>
          </motion.header>

          {/* =================================================
              MAIN CONTENT
          ================================================= */}

          <main className="w-full min-w-0 px-3 pb-6 pt-4 sm:px-4 sm:pt-5 lg:px-5 lg:pt-5">

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="mx-auto w-full max-w-[1700px] space-y-4"
            >

              {/* =================================================
                  EMPLOYEE / TEAM TABS
              ================================================= */}

              <motion.div variants={itemVariants}>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-2 shadow-[0_3px_14px_rgba(15,23,42,0.03)]">
                  <EmployeeTabs
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                  />
                </div>
              </motion.div>

              {/* =================================================
                  EMPLOYEE MODULE
              ================================================= */}

              {activeTab === "employees" && (
                <motion.div
                  key="employees"
                  variants={itemVariants}
                  initial="hidden"
                  animate="visible"
                  className="w-full min-w-0 space-y-4"
                >

                  {!hasLoadedEmployees ? (
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_3px_14px_rgba(15,23,42,0.03)] sm:p-4">
                      <EmployeeSkeleton />
                    </div>
                  ) : (
                    <>
                      {/* EMPLOYEE SEARCH */}

                      <motion.div
                        variants={itemVariants}
                        className="min-w-0"
                      >
                        <EmployeeSearch
                          search={search}
                          filter={filter}
                          onSearch={handleSearch}
                          onFilterChange={handleFilterChange}
                          onAddEmployee={handleAddEmployee}
                          onAddTeam={handleAddTeam}
                          onClearEmployees={handleClearEmployees}
                          onViewTrash={handleViewTrash}
                          onRefresh={handleRefresh}
                          isRefreshing={isLoading}
                        />
                      </motion.div>

                      {/* EMPLOYEE TABLE */}

                      <motion.div
                        variants={itemVariants}
                        className="min-w-0"
                      >
                        <EmployeeTable
                          employees={employees}
                          onView={handleViewEmployee}
                          onEdit={handleEditEmployee}
                          onDisable={handleToggleEmployeeStatus}
                          onDelete={handleDeleteEmployee}
                        />
                      </motion.div>

                      {/* EMPLOYEE PAGINATION */}

{totalCount > pageSize && (
  <motion.div
    variants={itemVariants}
    className="min-w-0"
  >
    <div className="rounded-2xl border border-slate-200/80 bg-white px-3 py-2 shadow-[0_3px_14px_rgba(15,23,42,0.03)] sm:px-4">
      <EmployeePagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  </motion.div>
)}
                    </>
                  )}

                </motion.div>
              )}

              {/* =================================================
                  TEAM MODULE
              ================================================= */}

              {activeTab === "teams" && (
                <motion.div
                  key="teams"
                  variants={itemVariants}
                  initial="hidden"
                  animate="visible"
                  className="w-full min-w-0"
                >
                  <TeamsPage />
                </motion.div>
              )}

            </motion.div>

          </main>
        </div>

        {/* =================================================
            EMPLOYEE FORM MODAL
        ================================================= */}

        <EmployeeModal
          isOpen={isEmployeeFormOpen}
          onClose={handleCloseEmployeeModal}
          title={
            isEditMode
              ? "Edit Employee"
              : "Add New Employee"
          }
          description={
            isEditMode
              ? "Update the employee profile, employment information and login account."
              : "Create the employee profile, employment information and login account."
          }
        >
          <EmployeeForm
            key={selectedEmployee?.uuid || "new-employee"}
            mode={isEditMode ? "edit" : "add"}
            initialData={
              selectedEmployee
                ? getEditInitialData(selectedEmployee)
                : undefined
            }
            onClose={handleCloseEmployeeModal}
            onSubmit={handleEmployeeSubmit}
            isLoading={isLoading}
            error={error}
          />
        </EmployeeModal>

        {/* =================================================
            EMPLOYEE DETAILS MODAL
        ================================================= */}

        <EmployeeModal
          isOpen={isEmployeeDetailsOpen}
          onClose={handleCloseEmployeeDetails}
          title="Employee Details"
          description={
            viewEmployee
              ? `Complete profile details for ${
                  viewEmployee.first_name
                } ${
                  viewEmployee.last_name
                }`
              : "Employee details"
          }
        >
          {viewEmployee && (
            <EmployeeDetails
              employee={viewEmployee}
            />
          )}
        </EmployeeModal>

        {/* =================================================
            EMPLOYEE DELETE OTP MODAL
        ================================================= */}

        <EmployeeDeleteOtpModal
          isOpen={isDeleteOtpModalOpen}
          employee={deleteTargetEmployee}
          isLoading={isLoading}
          onClose={handleCloseDeleteOtpModal}
          onSendOtp={handleStartDeleteOtp}
          onResendOtp={handleResendDeleteOtp}
          onConfirmDelete={handleVerifyDeleteOtp}
        />

        {/* =================================================
            SOFT DELETED EMPLOYEES MODAL
        ================================================= */}

        <EmployeeModal
          isOpen={isTrashOpen}
          onClose={() => setIsTrashOpen(false)}
          title="Deleted Employees"
          description="Employees that have been moved to trash."
        >

          {/* ========================= TRASH SUMMARY ========================= */}

          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-[#E7E5ED] bg-[#F8F8FF] px-4 py-3">

            <div className="flex items-center gap-2.5">

              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
                <Trash2 size={16} />
              </div>

              <div>
                <p className="text-[11px] font-semibold text-slate-700">
                  Deleted Employees
                </p>

                <p className="mt-0.5 text-[10px] text-slate-400">
                  Employees currently in trash
                </p>
              </div>

            </div>

            <span className="rounded-lg bg-white px-3 py-1.5 text-[11px] font-bold text-[#2E3192] shadow-sm">
              {trashTotalCount}
            </span>

          </div>

          {/* ========================= LOADING ========================= */}

          {isTrashLoading ? (
            <div className="space-y-3 py-3">

              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="flex animate-pulse items-center gap-3 rounded-xl border border-slate-100 p-3"
                >
                  <div className="h-10 w-10 rounded-full bg-slate-100" />

                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-36 rounded bg-slate-100" />
                    <div className="h-2.5 w-48 rounded bg-slate-100" />
                  </div>

                  <div className="h-8 w-16 rounded-lg bg-slate-100" />
                </div>
              ))}

            </div>
          ) : trashEmployees.length === 0 ? (

            /* ========================= EMPTY STATE ========================= */

            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-5 py-12 text-center">

              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F0F0FF] text-[#2E3192]">
                <Trash2 size={23} strokeWidth={1.7} />
              </div>

              <p className="mt-4 text-sm font-semibold text-slate-700">
                Trash is empty
              </p>

              <p className="mt-1 text-[11px] text-slate-400">
                No soft-deleted employees found.
              </p>

            </div>

          ) : (

            /* ========================= TRASH EMPLOYEES ========================= */

            <div className="space-y-2.5">

              {trashEmployees.map((employee) => {
                const employeeName =
                  `${employee.first_name || ""} ${
                    employee.last_name || ""
                  }`.trim() || "Unnamed Employee";

                const initials =
                  `${employee.first_name?.[0] || ""}${
                    employee.last_name?.[0] || ""
                  }`.toUpperCase();

                return (
                  <div
                    key={employee.uuid}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E7E5ED] bg-white px-3 py-3 transition-all duration-200 hover:border-[#D2D1F3] hover:bg-[#FCFCFF] sm:px-4"
                  >

                    {/* EMPLOYEE INFORMATION */}

                    <div className="flex min-w-0 items-center gap-3">

                      {/* AVATAR */}

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[11px] font-semibold text-[#2E3192]">

                        {employee.profile_image ? (
                          <img
                            src={employee.profile_image}
                            alt={employeeName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          initials || "EM"
                        )}

                      </div>

                      {/* DETAILS */}

                      <div className="min-w-0">

                        <p className="truncate text-xs font-semibold text-slate-800">
                          {employeeName}
                        </p>

                        <p className="mt-0.5 truncate text-[10px] text-slate-400">
                          {employee.email}
                        </p>

                        <p className="mt-0.5 truncate text-[10px] font-medium text-[#777985]">
                          {employee.employee_code}
                        </p>

                      </div>
                    </div>

                    {/* ACTIONS */}

                    <div className="flex shrink-0 items-center gap-1.5">

                      {/* RESTORE */}

                      <button
                        type="button"
                        onClick={() => handleRestoreEmployee(employee)}
                        title="Restore employee"
                        aria-label={`Restore ${employeeName}`}
                        disabled={isTrashLoading}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCDCF0] bg-white text-[#2E3192] transition hover:border-[#B9BAFF] hover:bg-[#F0F0FF] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <RotateCcw
                          size={15}
                          strokeWidth={1.8}
                        />
                      </button>

                      {/* PERMANENT DELETE */}

                      <button
                        type="button"
                        onClick={() => handleForceDeleteEmployee(employee)}
                        title="Permanently delete"
                        aria-label={`Permanently delete ${employeeName}`}
                        disabled={isTrashLoading}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 bg-white text-red-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2
                          size={15}
                          strokeWidth={1.8}
                        />
                      </button>

                    </div>

                  </div>
                );
              })}

            </div>
          )}

{/* ========================= TRASH PAGINATION ========================= */}

{trashTotalCount > trashPageSize && (
  <div className="mt-4">

    <div className="mb-2 flex items-center justify-between gap-2">

      <p className="text-[10px] font-medium text-slate-500">
        Showing{" "}
        <span className="font-semibold text-[#2E3192]">
          {trashEmployees.length > 0
            ? (trashCurrentPage - 1) * trashPageSize + 1
            : 0}
        </span>
        {" "}to{" "}
        <span className="font-semibold text-[#2E3192]">
          {Math.min(
            trashCurrentPage * trashPageSize,
            trashTotalCount
          )}
        </span>
        {" "}of{" "}
        <span className="font-semibold text-[#2E3192]">
          {trashTotalCount}
        </span>
      </p>

      <span className="text-[10px] font-semibold text-[#2E3192]">
        {trashCurrentPage} / {trashTotalPages}
      </span>

    </div>

    <EmployeePagination
      currentPage={trashCurrentPage}
      totalPages={trashTotalPages}
      onPageChange={setTrashCurrentPage}
    />

  </div>
)}

        </EmployeeModal>

      </div>
    </ProtectedRoute>
  );
}
