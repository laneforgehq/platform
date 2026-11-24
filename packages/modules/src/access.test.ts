import { describe, expect, it } from 'vitest';
import { canAccess, evaluateAccess } from './access';
import type { AccessContext } from './types';

const ctx = (over: Partial<AccessContext> = {}): AccessContext => ({
  customer: { id: 'c1', role: 'member' },
  permissionKeys: [],
  entitlementKeys: [],
  enabledIntegrations: [],
  ...over,
});
const anon = ctx({ customer: null });

describe('evaluateAccess', () => {
  it('allows an empty requirement, even anonymous', () => {
    expect(evaluateAccess({}, anon).status).toBe('allowed');
  });
  it('auth: hidden when anonymous, allowed when signed in', () => {
    expect(evaluateAccess({ auth: true }, anon).status).toBe('hidden');
    expect(evaluateAccess({ auth: true }, ctx()).status).toBe('allowed');
  });
  it('permission: hidden when missing, allowed when held', () => {
    expect(evaluateAccess({ permission: 'staff' }, ctx()).status).toBe('hidden');
    expect(evaluateAccess({ permission: 'staff' }, ctx({ permissionKeys: ['staff'] })).status).toBe(
      'allowed',
    );
  });
  it('entitlement: locked when missing, allowed when held', () => {
    const r = evaluateAccess({ entitlement: 'pro' }, ctx());
    expect(r.status).toBe('locked');
    expect(r.reason).toContain('pro');
    expect(evaluateAccess({ entitlement: 'pro' }, ctx({ entitlementKeys: ['pro'] })).status).toBe(
      'allowed',
    );
  });
  it('integration: unavailable when tenant lacks it, allowed when enabled', () => {
    expect(evaluateAccess({ integration: 'stripe' }, ctx()).status).toBe('unavailable');
    expect(
      evaluateAccess({ integration: 'stripe' }, ctx({ enabledIntegrations: ['stripe'] })).status,
    ).toBe('allowed');
  });
  it('permission + entitlement: missing permission wins (hidden) over locked', () => {
    const req = { permission: 'staff', entitlement: 'pro' };
    expect(evaluateAccess(req, ctx({ entitlementKeys: [] })).status).toBe('hidden');
    expect(evaluateAccess(req, ctx({ permissionKeys: ['staff'] })).status).toBe('locked');
    expect(
      evaluateAccess(req, ctx({ permissionKeys: ['staff'], entitlementKeys: ['pro'] })).status,
    ).toBe('allowed');
  });
  it('auth outranks everything; integration outranks permission/entitlement', () => {
    const all = { auth: true, integration: 'stripe', permission: 'p', entitlement: 'e' };
    expect(evaluateAccess(all, anon).status).toBe('hidden');
    expect(evaluateAccess(all, ctx()).status).toBe('unavailable');
    expect(evaluateAccess(all, ctx({ enabledIntegrations: ['stripe'] })).status).toBe('hidden');
    expect(
      evaluateAccess(
        all,
        ctx({ enabledIntegrations: ['stripe'], permissionKeys: ['p'], entitlementKeys: ['e'] }),
      ).status,
    ).toBe('allowed');
  });
  it('does not mutate the context', () => {
    const c = ctx({ permissionKeys: ['a'] });
    const snapshot = JSON.stringify(c);
    evaluateAccess({ permission: 'a', entitlement: 'b' }, c);
    expect(JSON.stringify(c)).toBe(snapshot);
  });
});

describe('canAccess', () => {
  it('is true only for allowed', () => {
    expect(canAccess({ auth: true }, ctx())).toBe(true);
    expect(canAccess({ auth: true }, anon)).toBe(false);
    expect(canAccess({ entitlement: 'x' }, ctx())).toBe(false);
  });
});
