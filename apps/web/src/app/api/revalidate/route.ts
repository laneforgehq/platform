// POST /api/revalidate — busts a tenant's cached page/nav data on demand. Called by Payload
// afterChange/afterDelete hooks so a content edit shows up with no deploy. Authenticated by a
// shared secret (constant-time check); the body says which tenant-scoped tag to revalidate.
import { revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';

import { navTag, pageTag } from '@/lib/cache-tags';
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
  const tag =
    target.scope === 'page' ? pageTag(target.tenantId, target.path) : navTag(target.tenantId);
  revalidateTag(tag);
  return NextResponse.json({ ok: true, revalidated: tag });
}
