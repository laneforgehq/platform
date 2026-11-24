import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Gate } from './gate';
import type { AccessContext } from './types';

const base: AccessContext = {
  customer: { id: 'c1' },
  permissionKeys: ['staff'],
  entitlementKeys: [],
  enabledIntegrations: [],
};
const html = (el: ReactElement) => renderToStaticMarkup(el);

describe('Gate', () => {
  it('renders children when allowed', () => {
    expect(
      html(
        <Gate requires={{ permission: 'staff' }} context={base}>
          ok
        </Gate>,
      ),
    ).toBe('ok');
  });
  it('renders nothing when hidden', () => {
    expect(
      html(
        <Gate requires={{ permission: 'admin' }} context={base} fallback="f">
          ok
        </Gate>,
      ),
    ).toBe('');
  });
  it('renders nothing when unavailable', () => {
    expect(
      html(
        <Gate requires={{ integration: 'x' }} context={base} fallback="f">
          ok
        </Gate>,
      ),
    ).toBe('');
  });
  it('disables (renders inert) instead of hiding when mode="disable"', () => {
    const out = html(
      <Gate requires={{ permission: 'admin' }} context={base} mode="disable">
        ok
      </Gate>,
    );
    expect(out).toContain('aria-disabled="true"');
    expect(out).toContain('ok');
  });
  it('renders the fallback when locked, nothing if none', () => {
    expect(
      html(
        <Gate requires={{ entitlement: 'pro' }} context={base} fallback="unlock">
          ok
        </Gate>,
      ),
    ).toBe('unlock');
    expect(
      html(
        <Gate requires={{ entitlement: 'pro' }} context={base}>
          ok
        </Gate>,
      ),
    ).toBe('');
  });
});
