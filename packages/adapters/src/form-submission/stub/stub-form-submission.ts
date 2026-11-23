// Stub FormSubmissionPort adapter: delivers nothing. It hands the submission to an optional
// sink (so callers/tests can observe it) and reports success. Real delivery is a later adapter.
import type { FormSubmission, FormSubmissionPort, FormSubmissionResult } from '../port';

export interface StubFormSubmissionOptions {
  /** Observe each accepted submission (e.g. a logger). Defaults to a no-op. */
  onSubmit?: (submission: FormSubmission) => void;
}

export function createStubFormSubmissionPort(
  options: StubFormSubmissionOptions = {},
): FormSubmissionPort {
  let counter = 0;
  return {
    async submit(submission: FormSubmission): Promise<FormSubmissionResult> {
      options.onSubmit?.(submission);
      counter += 1;
      return { ok: true, submissionId: `stub-${counter}` };
    },
  };
}
