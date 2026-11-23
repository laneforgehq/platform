// Single source of truth for the theme's CSS custom-property names. Both the writer
// (cssVarsFromTheme) and the readers (token accessors) build names from here, so the
// var scheme is defined once and the two can never drift.

/** camelCase → kebab-case (fontFamilyHeading → font-family-heading). */
export function toKebab(value: string): string {
  return value.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

/** CSS custom-property name for each token category. */
export const cssVarName = {
  color: (name: string): string => `--color-${toKebab(name)}`,
  typography: (name: string): string => `--${toKebab(name)}`,
  spacing: (step: string): string => `--spacing-${toKebab(step)}`,
  radius: (step: string): string => `--radius-${toKebab(step)}`,
} as const;
