import { z } from "zod";

/* =========================================================
   COMMON SCHEMAS
========================================================= */

// Client ID
const clientIdSchema = z.coerce
  .number()
  .int()
  .positive("Client is required.");

// Employee ID
const employeeIdSchema = z.coerce
  .number()
  .int()
  .positive("Employee is required.");

// Date
const dateSchema = z
  .string()
  .trim()
  .min(1, "Date is required.")
  .refine(
    (value) => /^\d{4}-\d{2}-\d{2}$/.test(value),
    {
      message: "Date must be in YYYY-MM-DD format.",
    }
  );

// Time
const timeSchema = z
  .string()
  .trim()
  .min(1, "Time is required.")
  .refine(
    (value) => /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value),
    {
      message: "Time must be in HH:mm format.",
    }
  );

// Status
const statusSchema = z.enum(
  [
    "pending",
    "confirmed",
    "delayed",
    "completed",
    "cancelled",
  ],
  {
    message: "Invalid shoot schedule status.",
  }
);

// Notes
const notesSchema = z
  .string()
  .trim()
  .max(5000, "Notes cannot exceed 5000 characters.")
  .optional()
  .nullable();

// Cancellation Reason
const cancellationReasonSchema = z
  .string()
  .trim()
  .min(1, "Cancellation reason is required.")
  .max(5000, "Cancellation reason cannot exceed 5000 characters.");

/* =========================================================
   CREATE SHOOT SCHEDULE
========================================================= */

export const createShootScheduleSchema = z
  .object({
    client_id: clientIdSchema,

    employee_id: employeeIdSchema,

    start_date: dateSchema,

    end_date: dateSchema,

    start_time: timeSchema,

    end_time: timeSchema,

    notes: notesSchema,
  })
  .superRefine((data, ctx) => {
    if (data.end_date < data.start_date) {
      ctx.addIssue({
        code: "custom",
        path: ["end_date"],
        message: "End date cannot be before start date.",
      });
    }

    if (
      data.start_date === data.end_date &&
      data.end_time <= data.start_time
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["end_time"],
        message: "End time must be after start time.",
      });
    }
  });

/* =========================================================
   UPDATE SHOOT SCHEDULE
========================================================= */

export const updateShootScheduleSchema = z
  .object({
    client_id: clientIdSchema.optional(),

    employee_id: employeeIdSchema.optional(),

    start_date: dateSchema.optional(),

    end_date: dateSchema.optional(),

    start_time: timeSchema.optional(),

    end_time: timeSchema.optional(),

    notes: notesSchema,
  })
  .superRefine((data, ctx) => {
    if (
      data.start_date &&
      data.end_date &&
      data.end_date < data.start_date
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["end_date"],
        message: "End date cannot be before start date.",
      });
    }

    if (
      data.start_date &&
      data.end_date &&
      data.start_date === data.end_date &&
      data.start_time &&
      data.end_time &&
      data.end_time <= data.start_time
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["end_time"],
        message: "End time must be after start time.",
      });
    }
  });

/* =========================================================
   CONFIRM SHOOT SCHEDULE
========================================================= */

export const confirmShootScheduleSchema = z.object({
  notes: notesSchema,
});

/* =========================================================
   DELAY SHOOT SCHEDULE
========================================================= */

export const delayShootScheduleSchema = z
  .object({
    start_date: dateSchema,

    end_date: dateSchema,

    start_time: timeSchema,

    end_time: timeSchema,

    notes: notesSchema,
  })
  .superRefine((data, ctx) => {
    if (data.end_date < data.start_date) {
      ctx.addIssue({
        code: "custom",
        path: ["end_date"],
        message: "End date cannot be before start date.",
      });
    }

    if (
      data.start_date === data.end_date &&
      data.end_time <= data.start_time
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["end_time"],
        message: "End time must be after start time.",
      });
    }
  });

/* =========================================================
   COMPLETE SHOOT SCHEDULE
========================================================= */

export const completeShootScheduleSchema = z.object({
  notes: notesSchema,
});

/* =========================================================
   CANCEL SHOOT SCHEDULE
========================================================= */

export const cancelShootScheduleSchema = z.object({
  cancellation_reason: cancellationReasonSchema,

  notes: notesSchema,
});

/* =========================================================
   SHOOT SCHEDULE LIST QUERY
========================================================= */

export const shootScheduleListQuerySchema = z
  .object({
    client_id: clientIdSchema.optional(),

    employee_id: employeeIdSchema.optional(),

    status: statusSchema.optional(),

    start_date: dateSchema.optional(),

    end_date: dateSchema.optional(),

    search: z
      .string()
      .trim()
      .optional(),

    page: z.coerce
      .number()
      .int()
      .positive("Page must be greater than 0.")
      .optional(),

    limit: z.coerce
      .number()
      .int()
      .positive("Limit must be greater than 0.")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.start_date &&
      data.end_date &&
      data.end_date < data.start_date
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["end_date"],
        message: "End date cannot be before start date.",
      });
    }
  });

/* =========================================================
   FORM TYPES
========================================================= */

export type CreateShootScheduleFormData = z.infer<
  typeof createShootScheduleSchema
>;

export type UpdateShootScheduleFormData = z.infer<
  typeof updateShootScheduleSchema
>;

export type ConfirmShootScheduleFormData = z.infer<
  typeof confirmShootScheduleSchema
>;

export type DelayShootScheduleFormData = z.infer<
  typeof delayShootScheduleSchema
>;

export type CompleteShootScheduleFormData = z.infer<
  typeof completeShootScheduleSchema
>;

export type CancelShootScheduleFormData = z.infer<
  typeof cancelShootScheduleSchema
>;

export type ShootScheduleListQueryData = z.infer<
  typeof shootScheduleListQuerySchema
>;