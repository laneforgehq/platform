'use server';

import { redirect } from 'next/navigation';

import { clearSession, payloadLogin, setSession } from '@/lib/auth';
import { loginInputSchema } from '@/lib/login-input';
import { currentTenantSlug } from '@/lib/tenant';

export async function login(formData: FormData): Promise<void> {
  const parsed = loginInputSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!parsed.success) redirect('/login?error=invalid');

  const result = await payloadLogin(parsed.data.email, parsed.data.password);
  if (!result) redirect('/login?error=credentials');

  // Tenant-scope the login: a customer may only sign in on their own tenant's app host. Reuse the
  // generic `credentials` error on mismatch so we don't reveal that the credentials were valid.
  const slug = await currentTenantSlug();
  if (!slug || result.customer.tenantId !== slug) redirect('/login?error=credentials');

  await setSession(result.token);
  redirect('/');
}

export async function logout(): Promise<void> {
  await clearSession();
  redirect('/login');
}
