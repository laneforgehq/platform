import { describe, expect, it } from 'vitest';
import { DEFAULT_THEME, mergeTheme, toManifest, type TenantRow } from './tenant-mapping';

const row = (over: Partial<TenantRow> = {}): TenantRow => ({
  slug: 'bluemango',
  name: 'Blue Mango',
  enabled_modules: ['booking', 'courses'],
  theme: {},
  integrations: {},
  domains: ['bluemango.example'],
  ...over,
});

describe('mergeTheme', () => {
  it('falls back to defaults for missing or non-string values', () => {
    expect(mergeTheme(undefined)).toEqual(DEFAULT_THEME);
    expect(mergeTheme({ colors: { primary: 123 } }).colors.primary).toBe(
      DEFAULT_THEME.colors.primary,
    );
  });

  it('keeps string overrides and preserves default scale keys', () => {
    const theme = mergeTheme({
      colors: { primary: '#abcdef' },
      spacing: { md: '2rem', custom: '9rem' },
    });
    expect(theme.colors.primary).toBe('#abcdef');
    expect(theme.colors.secondary).toBe(DEFAULT_THEME.colors.secondary);
    expect(theme.spacing.md).toBe('2rem');
    expect(theme.spacing.sm).toBe(DEFAULT_THEME.spacing.sm);
    expect(theme.spacing.custom).toBe('9rem');
  });
});

describe('toManifest', () => {
  it('maps a well-formed row to a manifest', () => {
    const manifest = toManifest(row());
    expect(manifest).toMatchObject({
      tenantId: 'bluemango',
      name: 'Blue Mango',
      domains: ['bluemango.example'],
      enabledModules: ['booking', 'courses'],
    });
  });

  it('coerces a non-array enabled_modules to an empty list', () => {
    expect(toManifest(row({ enabled_modules: null })).enabledModules).toEqual([]);
    expect(toManifest(row({ enabled_modules: 'booking' })).enabledModules).toEqual([]);
  });
});
