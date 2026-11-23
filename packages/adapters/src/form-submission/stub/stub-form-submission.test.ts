import { describe, expect, it } from 'vitest';
import type { FormSubmission } from '../port';
import { createStubFormSubmissionPort } from './stub-form-submission';

const submission: FormSubmission = {
  tenantId: 'tenant-a',
  fields: { name: 'Asha', email: 'asha@example.com' },
};

describe('stub FormSubmissionPort', () => {
  it('returns a success result with a submission id', async () => {
    const port = createStubFormSubmissionPort();
    const result = await port.submit(submission);
    expect(result).toEqual({ ok: true, submissionId: 'stub-1' });
  });

  it('hands each submission to the sink and issues distinct ids', async () => {
    const seen: FormSubmission[] = [];
    const port = createStubFormSubmissionPort({ onSubmit: (s) => seen.push(s) });
    const first = await port.submit(submission);
    const second = await port.submit(submission);
    expect(seen).toEqual([submission, submission]);
    expect(first).not.toEqual(second);
  });
});
