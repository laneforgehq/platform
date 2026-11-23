// FormSubmissionPort — where a website form's submission goes (platform-architecture §6:
// ports & adapters). Business code (the web app's form route) depends on this interface only;
// the provider (email, CRM, webhook…) is an adapter behind it.

/** A submitted form: always tenant-scoped, with the field values keyed by field name. */
export interface FormSubmission {
  tenantId: string;
  /** Page path the form was submitted from, for context (optional). */
  source?: string;
  fields: Record<string, string>;
}

/** Typed failure reasons so callers branch on a code, not free text (conventions §4). */
export type FormSubmissionError = 'unknown-tenant' | 'invalid-submission' | 'submission-failed';

/** Outcome of a submission — a result value, not an exception, so callers branch explicitly. */
export type FormSubmissionResult =
  { ok: true; submissionId: string } | { ok: false; error: FormSubmissionError };

export interface FormSubmissionPort {
  submit(submission: FormSubmission): Promise<FormSubmissionResult>;
}
