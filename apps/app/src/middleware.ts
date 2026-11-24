// Stamps the normalised host onto a header the server reads to resolve the tenant — same pattern
// as apps/web. Full resolution happens server-side (the edge can't reach Postgres).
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
