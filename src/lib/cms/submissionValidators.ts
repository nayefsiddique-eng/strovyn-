import { z } from 'zod';

export const QUOTE_REQUEST_STATUSES = [
  'new',
  'contacted',
  'site_visit',
  'quoted',
  'won',
  'lost',
] as const;
export type QuoteRequestStatus = (typeof QUOTE_REQUEST_STATUSES)[number];

export const JOB_APPLICATION_STATUSES = [
  'pending',
  'reviewing',
  'interviewed',
  'rejected',
  'hired',
] as const;
export type JobApplicationStatus = (typeof JOB_APPLICATION_STATUSES)[number];

export const CUSTOMER_FEEDBACK_STATUSES = [
  'pending',
  'reviewed',
  'approved',
  'rejected',
  'archived',
] as const;
export type CustomerFeedbackStatus = (typeof CUSTOMER_FEEDBACK_STATUSES)[number];

const ExpectedTimestampSchema = z.union([
  z.string().trim().min(1, 'expected_updated_at is required.'),
  z.date().transform((d) => d.toISOString()),
]);

const OptionalAdminNotesSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (typeof val !== 'string') return null;
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed : null;
  })
  .refine((val) => val === null || val.length <= 4000, {
    message: 'Internal notes must be at most 4000 characters.',
  });

export const SubmissionListQuerySchema = z.object({
  page: z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .optional()
    .transform((v) => {
      const n = Number(v);
      return Number.isInteger(n) && n >= 1 ? n : 1;
    }),
  pageSize: z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .optional()
    .transform((v) => {
      const n = Number(v);
      if (!Number.isInteger(n) || n < 1) return 20;
      return Math.min(n, 50);
    }),
  status: z
    .union([z.string(), z.null(), z.undefined()])
    .optional()
    .transform((v) => (typeof v === 'string' && v.trim() ? v.trim().toLowerCase() : 'all')),
  search: z
    .union([z.string(), z.null(), z.undefined()])
    .optional()
    .transform((v) => (typeof v === 'string' ? v.trim().slice(0, 120) : '')),
  assignedStaffId: z
    .union([z.string(), z.null(), z.undefined()])
    .optional()
    .transform((v) => (typeof v === 'string' && v.trim() ? v.trim() : 'all')),
  rating: z
    .union([z.string(), z.number(), z.null(), z.undefined()])
    .optional()
    .transform((v) => {
      if (v === null || v === undefined || v === '' || v === 'all') return null;
      const n = Number(v);
      return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
    }),
});

export type SubmissionListQuery = z.infer<typeof SubmissionListQuerySchema>;

export const UpdateQuoteSubmissionSchema = z
  .object({
    expected_updated_at: ExpectedTimestampSchema,
    status: z.enum(QUOTE_REQUEST_STATUSES).optional(),
    assigned_staff_id: z.union([z.string().uuid(), z.null()]).optional(),
    follow_up_date: z
      .union([
        z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Follow-up date must be YYYY-MM-DD.'),
        z.literal(''),
        z.null(),
      ])
      .optional()
      .transform((v) => (v === '' ? null : v)),
    admin_notes: OptionalAdminNotesSchema.optional(),
  })
  .refine(
    (d) =>
      d.status !== undefined ||
      d.assigned_staff_id !== undefined ||
      d.follow_up_date !== undefined ||
      d.admin_notes !== undefined,
    {
      message: 'At least one pipeline field or internal note must be provided.',
    }
  );

export const UpdateApplicationSubmissionSchema = z
  .object({
    expected_updated_at: ExpectedTimestampSchema,
    status: z.enum(JOB_APPLICATION_STATUSES).optional(),
    admin_notes: OptionalAdminNotesSchema.optional(),
  })
  .refine((d) => d.status !== undefined || d.admin_notes !== undefined, {
    message: 'At least one of status or admin_notes must be provided.',
  });

export const UpdateFeedbackSubmissionSchema = z
  .object({
    expected_updated_at: ExpectedTimestampSchema,
    status: z.enum(CUSTOMER_FEEDBACK_STATUSES).optional(),
    admin_notes: OptionalAdminNotesSchema.optional(),
  })
  .refine((d) => d.status !== undefined || d.admin_notes !== undefined, {
    message: 'At least one of status or admin_notes must be provided.',
  });
