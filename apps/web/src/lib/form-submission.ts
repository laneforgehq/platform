// Form submission handling for the Form block: validate the untrusted POST body at the boundary,
// then hand a tenant-scoped submission to the FormSubmissionPort. Framework-free so it is
// unit-testable; the route handler only adapts Request/Response around it.
import { z } from 'zod';
import { FIELD_NAME_PATTERN } from '@laneforge/blocks';
import type { FormSubmissionPort, FormSubmissionResult } from '@laneforge/adapters';

const MAX_FIELDS = 50;
const MAX_VALUE_LENGTH = 5000;

// Same field-name shape the Form block enforces (single source of truth in @laneforge/blocks).
const fieldsSchema = z
  .record(z.string().regex(FIELD_NAME_PATTERN), z.string().max(MAX_VALUE_LENGTH))
  .refine((fields) => Object.keys(fields).length > 0 && Object.keys(fields).length <= MAX_FIELDS, {
    message: 'unexpected number of fields',
  });

/** Collect the string entries of a posted form (files and non-strings are ignored). */
function fieldsFromFormData(formData: FormData): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === 'string') {
      fields[key] = value;
    }
  }
  return fields;
}

export async function submitForm(
  formData: FormData,
  context: { tenantId: string; source?: string },
  port: FormSubmissionPort,
): Promise<FormSubmissionResult> {
  const parsed = fieldsSchema.safeParse(fieldsFromFormData(formData));
  if (!parsed.success) {
    return { ok: false, error: 'invalid-submission' };
  }
  return port.submit({
    tenantId: context.tenantId,
    ...(context.source ? { source: context.source } : {}),
    fields: parsed.data,
  });
}
