import { z } from 'zod';

export const FORM_FIELD_TYPES = ['text', 'email', 'textarea'] as const;
export type FormFieldType = (typeof FORM_FIELD_TYPES)[number];

/** Where the Form block POSTs. A fixed platform route (served by apps/web) rather than a
 * config value, so tenant-authored config can never point a form at an arbitrary URL. */
export const FORM_ACTION_PATH = '/api/forms';

// Field names become form-data keys: restrict to a safe identifier shape. Exported so the
// server-side submission handler validates against the same pattern (one source of truth).
export const FIELD_NAME_PATTERN = /^[a-z][a-z0-9_-]*$/i;
const fieldNameSchema = z.string().regex(FIELD_NAME_PATTERN, 'invalid field name');

const fieldSchema = z.object({
  name: fieldNameSchema,
  label: z.string(),
  type: z.enum(FORM_FIELD_TYPES),
  required: z.boolean().optional(),
});

export const formSchema = z.object({
  heading: z.string().optional(),
  fields: z
    .array(fieldSchema)
    .min(1)
    .refine((fields) => new Set(fields.map((f) => f.name)).size === fields.length, {
      message: 'field names must be unique',
    }),
  submitLabel: z.string(),
});

export type FormProps = z.infer<typeof formSchema>;
