
// =========================================================
// Welcome Type
// =========================================================

export type WelcomeType = "FIRST_LOGIN" | "MONTHLY";

export type WelcomeRole = "CLIENT" | "EMPLOYEE";

// =========================================================
// Client Monthly Performance
// =========================================================

export interface ClientWelcomeMetrics {
  adSpend: number;
  impressions: number;
  clicks: number;
  leads: number;
  conversionRate: number;
}

export interface ClientWelcomeComparison {
  leadsChange: number | null;
  conversionRateChange: number | null;
}

// =========================================================
// Employee Monthly Performance
// =========================================================

export interface EmployeeWelcomeMetrics {
  completedTasks: number;
}

export interface EmployeeWelcomeComparison {
  completedTasksChange: number | null;
}

// =========================================================
// Monthly Performance
// =========================================================

export interface ClientMonthlyPerformance {
  month: string;
  monthLabel: string;
  current: ClientWelcomeMetrics;
  previous: ClientWelcomeMetrics;
  comparison: ClientWelcomeComparison;
}

export interface EmployeeMonthlyPerformance {
  month: string;
  monthLabel: string;
  current: EmployeeWelcomeMetrics;
  previous: EmployeeWelcomeMetrics;
  comparison: EmployeeWelcomeComparison;
}

// =========================================================
// Welcome Data
// =========================================================

export interface FirstLoginWelcomeData {
  show: true;
  welcomeType: "FIRST_LOGIN";
  role: WelcomeRole;
  title: string;
  message: string;
  periodKey: "FIRST_LOGIN";
}

export interface MonthlyWelcomeData {
  show: true;
  welcomeType: "MONTHLY";
  role: WelcomeRole;
  title: string;
  message: string;
  periodKey: string;
  performance:
    | ClientMonthlyPerformance
    | EmployeeMonthlyPerformance;
}

export interface NoWelcomeData {
  show: false;
  welcomeType: null;
  role: WelcomeRole;
}

export type WelcomeData =
  | FirstLoginWelcomeData
  | MonthlyWelcomeData
  | NoWelcomeData;

// =========================================================
// Get Welcome Response
// =========================================================

export interface GetWelcomeResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: WelcomeData | null;
  errors: unknown;
  timestamp: string;
}

// =========================================================
// Mark Welcome As Shown Request
// =========================================================

export interface MarkWelcomeAsShownRequest {
  welcomeType: WelcomeType;
  periodKey: string;
}

// =========================================================
// Mark Welcome As Shown Response
// =========================================================

export interface MarkWelcomeAsShownData {
  alreadyShown: boolean;
}

export interface MarkWelcomeAsShownResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: MarkWelcomeAsShownData | null;
  errors: unknown;
  timestamp: string;
}
