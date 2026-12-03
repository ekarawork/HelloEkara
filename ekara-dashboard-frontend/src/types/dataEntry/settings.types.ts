
/* =========================================================
   DATA ENTRY SETTINGS TYPES
========================================================= */

/* =========================
   Data Entry Profile
========================= */

export interface DataEntryProfile {
  id: number;
  uuid: string;

  first_name: string;
  last_name: string | null;

  email: string;

  role: "DATA_ENTRY";

  status: "ACTIVE" | "INACTIVE" | "BLOCKED";
}

/* =========================
   Update Data Entry Profile
========================= */

export interface UpdateDataEntryProfilePayload {
  first_name: string;
  last_name?: string | null;
  email: string;
}

/* =========================
   Data Entry Profile API Response
========================= */

export interface DataEntryProfileResponse {
  user: DataEntryProfile;
}

/* =========================
   Change Data Entry Password
========================= */

export interface ChangeDataEntryPasswordPayload {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

/* =========================
   Data Entry Settings Section
========================= */

export type DataEntrySettingsSection =
  | "profile"
  | "security";
