// Customer auth for the app plane, as a BFF over Payload. Payload owns password hashing + login +
// `me`; apps/app logs in against Payload's API, then keeps its OWN httpOnly session cookie holding
// the returned JWT (the Payload cookie is set for the CMS origin, not this one). Server-only.
import 'server-only';

import { cookies } from 'next/headers';
import { z } from 'zod';

import { customerSchema, type Customer } from './customer';
import { currentTenantSlug } from './tenant';

const SESSION_COOKIE = 'lf-app-session';
// Align the cookie lifetime with Payload's default JWT expiry (2h) so a stale cookie doesn't
// outlive its token.
const SESSION_MAX_AGE_SECONDS = 2 * 60 * 60;

// Validate Payload's responses at the boundary (conventions §7) rather than trusting a cast.
const loginResponseSchema = z.object({ token: z.string(), user: customerSchema });
const meResponseSchema = z.object({ user: customerSchema.nullable() });

export type { Customer };
export interface LoginResult {
  token: string;
  customer: Customer;
}

function payloadUrl(): string {
  const url = process.env.PAYLOAD_URL;
  if (!url) throw new Error('PAYLOAD_URL is not set.');
  return url;
}

// Wrap fetch so a network failure surfaces with context (§7: add context, don't swallow).
async function payloadFetch(path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(`${payloadUrl()}${path}`, { ...init, cache: 'no-store' });
  } catch (error) {
    throw new Error(`Payload request to ${path} failed: ${String(error)}`);
  }
}

/** Authenticate against Payload; returns the JWT + customer, or null on bad credentials (401).
 * A server/validation error throws rather than masquerading as "bad credentials". */
export async function payloadLogin(email: string, password: string): Promise<LoginResult | null> {
  const res = await payloadFetch('/api/customers/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`Payload login failed with status ${res.status}.`);
  const parsed = loginResponseSchema.safeParse(await res.json());
  if (!parsed.success) throw new Error('Payload login response did not match the expected shape.');
  return { token: parsed.data.token, customer: parsed.data.user };
}

/** The signed-in customer for this request, or null. Re-checks that the session's tenant matches
 * the request host, so a JWT minted on one tenant's host can't be replayed on another's. */
export async function getCurrentCustomer(): Promise<Customer | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const res = await payloadFetch('/api/customers/me', {
    headers: { Authorization: `JWT ${token}` },
  });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`Payload /me failed with status ${res.status}.`);
  const parsed = meResponseSchema.safeParse(await res.json());
  if (!parsed.success || !parsed.data.user) return null;
  const customer = parsed.data.user;
  if (customer.tenantId !== (await currentTenantSlug())) return null;
  return customer;
}

export async function setSession(token: string): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
    secure: process.env.NODE_ENV === 'production',
  });
}

export async function clearSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
