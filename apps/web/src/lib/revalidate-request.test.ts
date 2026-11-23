import { describe, expect, it } from 'vitest';
import { isRevalidateAuthorized, revalidateRequestSchema } from './revalidate-request';

describe('isRevalidateAuthorized', () => {
  it('accepts a matching secret and rejects a mismatch', () => {
    expect(isRevalidateAuthorized('s3cret', 's3cret')).toBe(true);
    expect(isRevalidateAuthorized('s3cret', 'wrong')).toBe(false);
  });

  it('fails closed when the secret is unset or absent', () => {
    expect(isRevalidateAuthorized(undefined, 's3cret')).toBe(false);
    expect(isRevalidateAuthorized('s3cret', null)).toBe(false);
  });
});

describe('revalidateRequestSchema', () => {
  it('accepts a page request with tenant + path', () => {
    const r = revalidateRequestSchema.safeParse({
      scope: 'page',
      tenantId: 'bluemango',
      path: '/',
    });
    expect(r.success).toBe(true);
  });

  it('accepts a nav request with just a tenant', () => {
    expect(revalidateRequestSchema.safeParse({ scope: 'nav', tenantId: 'bluemango' }).success).toBe(
      true,
    );
  });

  it('rejects a page request missing a path, and an unknown scope', () => {
    expect(revalidateRequestSchema.safeParse({ scope: 'page', tenantId: 'x' }).success).toBe(false);
    expect(revalidateRequestSchema.safeParse({ scope: 'other', tenantId: 'x' }).success).toBe(
      false,
    );
    expect(revalidateRequestSchema.safeParse({ scope: 'nav' }).success).toBe(false);
  });
});
