// POST /api/revalidate — busts a tenant's cached page/nav data on demand. Called by Payload
// afterChange/afterDelete hooks so a content edit shows up with no deploy. Authenticated by a
// shared secret (constant-time check); the body says which tenant-scoped tag to revalidate.
import { revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';

import { navTag, pageTag, tenantPagesTag } from '@/lib/cache-tags';
import {
  REVALIDATE_HEADER,
  isRevalidateAuthorized,
  revalidateRequestSchema,
} from '@/lib/revalidate-request';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (
    !isRevalidateAuthorized(process.env.REVALIDATE_SECRET, request.headers.get(REVALIDATE_HEADER))
  ) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => undefined);
  const parsed = revalidateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'invalid-body' }, { status: 400 });
  }

  const target = parsed.data;
  // A page edit also busts the tenant's page-list tag so the sitemap reflects adds/removes/renames.
  const tags =
    target.scope === 'page'
      ? [pageTag(target.tenantId, target.path), tenantPagesTag(target.tenantId)]
      : [navTag(target.tenantId)];
  for (const tag of tags) revalidateTag(tag);
  return NextResponse.json({ ok: true, revalidated: tags });
}
