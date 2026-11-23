import { describe, expect, it } from 'vitest';
import type { TenantManifest } from '@laneforge/types';
import { normaliseHost, resolveTenant } from './resolve-tenant';
import { loadTenantManifest, type TenantManifestSource } from './manifest-loader';

const emptyTheme = {
  colors: {},
  typography: {},
  spacing: {},
  radius: {},
} as TenantManifest['theme'];

function manifest(tenantId: string, domains: string[]): TenantManifest {
  return {
    tenantId,
    name: tenantId,
    domains,
    enabledModules: [],
    theme: emptyTheme,
    integrations: {},
  };
}

const manifests = [
  manifest('bluemango', ['bluemango.com', 'www.bluemango.com']),
  manifest('acme', ['acme.test']),
];

describe('normaliseHost', () => {
  it('strips port and lowercases', () => {
    expect(normaliseHost('BlueMango.com:3000')).toBe('bluemango.com');
  });
});

describe('resolveTenant', () => {
  it('matches a host against a tenant domain', () => {
    expect(resolveTenant('www.bluemango.com', manifests)?.tenantId).toBe('bluemango');
    expect(resolveTenant('acme.test:443', manifests)?.tenantId).toBe('acme');
  });

  it('returns null for an unknown or empty host', () => {
    expect(resolveTenant('unknown.example', manifests)).toBeNull();
    expect(resolveTenant('', manifests)).toBeNull();
  });
});

describe('loadTenantManifest', () => {
  const source: TenantManifestSource = {
    load: (id) =>
      Promise.resolve(id === 'bluemango' ? manifest('bluemango', ['bluemango.com']) : null),
  };

  it('loads a known tenant', async () => {
    expect((await loadTenantManifest('bluemango', source)).tenantId).toBe('bluemango');
  });

  it('throws for an unknown tenant', async () => {
    await expect(loadTenantManifest('nope', source)).rejects.toThrow('Unknown tenant: nope');
  });
});
