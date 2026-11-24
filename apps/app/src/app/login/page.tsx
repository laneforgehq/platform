import { login } from '@/app/actions';
import { LOGIN_ERRORS, type LoginErrorCode } from '@/lib/login-errors';

const field = { display: 'block', width: '100%', padding: '0.5rem', marginTop: '0.25rem' } as const;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const message = error ? (LOGIN_ERRORS[error as LoginErrorCode] ?? 'Could not sign in.') : null;

  return (
    <main style={{ maxWidth: 360, margin: '4rem auto', padding: '0 1rem' }}>
      <h1>Sign in</h1>
      {message ? (
        <p role="alert" style={{ color: '#b91c1c' }}>
          {message}
        </p>
      ) : null}
      <form action={login}>
        <label style={{ display: 'block', marginBottom: '0.75rem' }}>
          Email
          <input name="email" type="email" required autoComplete="email" style={field} />
        </label>
        <label style={{ display: 'block', marginBottom: '0.75rem' }}>
          Password
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            style={field}
          />
        </label>
        <button type="submit">Sign in</button>
      </form>
    </main>
  );
}
