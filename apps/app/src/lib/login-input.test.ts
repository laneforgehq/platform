import { describe, expect, it } from 'vitest';
import { loginInputSchema } from './login-input';

describe('loginInputSchema', () => {
  it('accepts a valid email and non-empty password', () => {
    expect(
      loginInputSchema.safeParse({ email: 'asha@bluemango.example', password: 'pw' }).success,
    ).toBe(true);
  });

  it('rejects a bad email or an empty password', () => {
    expect(loginInputSchema.safeParse({ email: 'nope', password: 'pw' }).success).toBe(false);
    expect(loginInputSchema.safeParse({ email: 'a@b.co', password: '' }).success).toBe(false);
  });
});
