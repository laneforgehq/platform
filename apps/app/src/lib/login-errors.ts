// Login error codes + their messages, defined once and shared by the login action and page.
// Note: a wrong-tenant login deliberately reuses `credentials` so it doesn't reveal that the
// credentials were valid (no account/validity oracle).
export const LOGIN_ERRORS = {
  invalid: 'Enter a valid email and password.',
  credentials: 'Incorrect email or password.',
} as const;

export type LoginErrorCode = keyof typeof LOGIN_ERRORS;
