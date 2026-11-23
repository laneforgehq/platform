// Pure mapping from a Payload tenants row to a TenantManifest. Kept free of IO (no pg,
// no server-only) so it is unit-testable on its own.
import type {
  IntegrationsConfig,
  ScaleTokens,
  TenantManifest,
  ThemeTokens,
} from '@laneforge/types';

// Sensible fallbacks so a partially-configured tenant still renders a coherent theme.
export const DEFAULT_THEME: ThemeTokens = {
  colors: {
    primary: '#1f6feb',
    secondary: '#0b3d91',
    accent: '#f5a623',
    background: '#ffffff',
    foreground: '#14181f',
    muted: '#5b6472',
  },
  typography: {
    fontFamilyHeading: 'system-ui, sans-serif',
    fontFamilyBody: 'system-ui, sans-serif',
    baseFontSize: '16px',
  },
  spacing: { sm: '0.5rem', md: '1rem', lg: '2rem', xl: '4rem' },
  radius: { sm: '4px', md: '8px' },
};

export interface TenantRow {
  slug: string;
  name: string;
  enabled_modules: unknown;
  theme: unknown;
  integrations: unknown;
  domains: string[];
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

function stringOr(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback;
}

/** Merge an open token scale, keeping only string overrides from the (jsonb) source. */
function mergeScale(base: ScaleTokens, override: unknown): ScaleTokens {
  const merged: ScaleTokens = { ...base };
  for (const [key, value] of Object.entries(asRecord(override))) {
    if (typeof value === 'string') {
      merged[key] = value;
    }
  }
  return merged;
}

export function mergeTheme(value: unknown): ThemeTokens {
  const theme = asRecord(value);
  const colors = asRecord(theme.colors);
  const typography = asRecord(theme.typography);
  const defaults = DEFAULT_THEME;
  return {
    colors: {
      primary: stringOr(colors.primary, defaults.colors.primary),
      secondary: stringOr(colors.secondary, defaults.colors.secondary),
      accent: stringOr(colors.accent, defaults.colors.accent),
      background: stringOr(colors.background, defaults.colors.background),
      foreground: stringOr(colors.foreground, defaults.colors.foreground),
      muted: stringOr(colors.muted, defaults.colors.muted),
    },
    typography: {
      fontFamilyHeading: stringOr(
        typography.fontFamilyHeading,
        defaults.typography.fontFamilyHeading,
      ),
      fontFamilyBody: stringOr(typography.fontFamilyBody, defaults.typography.fontFamilyBody),
      baseFontSize: stringOr(typography.baseFontSize, defaults.typography.baseFontSize),
    },
    spacing: mergeScale(defaults.spacing, theme.spacing),
    radius: mergeScale(defaults.radius, theme.radius),
  };
}

export function toManifest(row: TenantRow): TenantManifest {
  return {
    tenantId: row.slug,
    name: row.name,
    domains: row.domains,
    enabledModules: Array.isArray(row.enabled_modules) ? (row.enabled_modules as string[]) : [],
    theme: mergeTheme(row.theme),
    integrations: asRecord(row.integrations) as IntegrationsConfig,
  };
}
