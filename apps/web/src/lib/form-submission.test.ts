import { describe, expect, it } from 'vitest';
import { createStubFormSubmissionPort, type FormSubmission } from '@laneforge/adapters';
import { submitForm } from './form-submission';

function formData(entries: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) fd.append(k, v);
  return fd;
}

describe('submitForm', () => {
  it('passes a tenant-scoped submission to the port and returns success', async () => {
    const seen: FormSubmission[] = [];
    const port = createStubFormSubmissionPort({ onSubmit: (s) => seen.push(s) });
    const result = await submitForm(
      formData({ name: 'Asha', email: 'a@example.com' }),
      { tenantId: 'tenant-a', source: '/contact' },
      port,
    );
    expect(result.ok).toBe(true);
    expect(seen).toEqual([
      {
        tenantId: 'tenant-a',
        source: '/contact',
        fields: { name: 'Asha', email: 'a@example.com' },
      },
    ]);
  });

  it('rejects empty or malformed submissions without calling the port', async () => {
    const seen: FormSubmission[] = [];
    const port = createStubFormSubmissionPort({ onSubmit: (s) => seen.push(s) });
    expect(await submitForm(formData({}), { tenantId: 't' }, port)).toEqual({
      ok: false,
      error: 'invalid-submission',
    });
    expect(await submitForm(formData({ 'bad key': 'x' }), { tenantId: 't' }, port)).toEqual({
      ok: false,
      error: 'invalid-submission',
    });
    expect(seen).toHaveLength(0);
  });
});
