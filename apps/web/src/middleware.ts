// Tenant-resolution entry point. Runs on every request at the edge and stamps the
// normalised host onto a header the server components read to resolve the tenant. Full
// resolution (DB lookup) happens server-side — the edge runtime can't reach Postgres — so
// this deliberately inlines the tiny host normalisation rather than importing @laneforge/core
// (whose barrel pulls in pg / node:async_hooks, which are not edge-compatible).
import { NextResponse, type NextRequest } from 'next/server';

export function middleware(request: NextRequest): NextResponse {
  const host = (request.headers.get('host') ?? '').trim().toLowerCase().split(':')[0] ?? '';
  const headers = new Headers(request.headers);
  headers.set('x-tenant-host', host);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
