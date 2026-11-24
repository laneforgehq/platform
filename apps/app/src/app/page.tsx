// The protected dashboard shell. Unauthenticated requests are redirected to login. The gated
// module rendering (registry + roles + entitlements) lands in ticket 05.
import { redirect } from 'next/navigation';

import { logout } from '@/app/actions';
import { getCurrentCustomer } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect('/login');

  return (
    <main style={{ maxWidth: 640, margin: '3rem auto', padding: '0 1rem' }}>
      <h1>Welcome{customer.name ? `, ${customer.name}` : ''}</h1>
      <p>
        Signed in as {customer.email} — role: <strong>{customer.role}</strong>
      </p>
      <form action={logout}>
        <button type="submit">Log out</button>
      </form>
    </main>
  );
}
