// Per-tenant design tokens — the single source a tenant's theme is built from
// (platform-architecture §5: one tokens source for colour, type, spacing, radius →
// CSS variables, consumed by the design system in @laneforge/ui).

/** Named colour roles, resolved to CSS colour values per tenant. */
export interface ColorTokens {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  foreground: string;
  muted: string;
}

/** Typography tokens (the "type" axis). */
export interface TypographyTokens {
  fontFamilyHeading: string;
  fontFamilyBody: string;
  baseFontSize: string;
}

/**
 * A scale maps a step name to a CSS value, e.g. { sm: '0.5rem', md: '1rem' }.
 * Kept open so a tenant can define whatever steps its design needs.
 */
export type ScaleTokens = Record<string, string>;

/** The full token set for one tenant's theme. */
export interface ThemeTokens {
  colors: ColorTokens;
  typography: TypographyTokens;
  spacing: ScaleTokens;
  radius: ScaleTokens;
}
