// POST /api/forms — the endpoint the Form block posts to (FORM_ACTION_PATH). Resolves the tenant
// from the host, submits through the FormSubmissionPort, and answers with a success state:
// JSON for fetch clients, or a 303 back to the page (?form=sent) for plain HTML posts.
import { NextResponse, type NextRequest } from 'next/server';

import { getCurrentTenant } from '@/lib/current-tenant';
import { formSubmissionPort } from '@/lib/form-port';
import { submitForm } from '@/lib/form-submission';

export const dynamic = 'force-dynamic';

/** Same-origin path of the referring page, or `/` — never an arbitrary redirect target. */
function sourcePath(request: NextRequest): string {
  const referer = request.headers.get('referer');
  if (!referer) return '/';
  try {
    const url = new URL(referer);
    return url.origin === request.nextUrl.origin ? url.pathname : '/';
  } catch {
    // Malformed Referer header — fall back to the site root rather than fail the submission.
    return '/';
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const tenant = await getCurrentTenant();
  if (!tenant) {
    return NextResponse.json({ ok: false, error: 'unknown-tenant' }, { status: 404 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid-submission' }, { status: 400 });
  }

  const source = sourcePath(request);
  const result = await submitForm(
    formData,
    { tenantId: tenant.tenantId, source },
    formSubmissionPort,
  );
  if (!result.ok) {
    return NextResponse.json(result, { status: 400 });
  }

  if (request.headers.get('accept')?.includes('application/json')) {
    return NextResponse.json({ ok: true });
  }
  return NextResponse.redirect(new URL(`${source}?form=sent`, request.nextUrl.origin), 303);
}
