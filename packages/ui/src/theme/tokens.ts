// Typed references to the theme's CSS custom properties. Primitives and blocks use these
// instead of hard-coding colours/spacing, so output follows the active tenant's theme.
// Names come from the shared cssVarName scheme, so readers and the writer never drift.
import type { ColorTokens, TypographyTokens } from '@laneforge/types';
import { cssVarName } from './var-names';

type ColorName = keyof ColorTokens;
type TypographyName = keyof TypographyTokens;

/** `var(--…)` accessors for the theme custom properties (color, type, spacing, radius). */
export const token = {
  color: (name: ColorName): string => `var(${cssVarName.color(name)})`,
  font: (name: TypographyName): string => `var(${cssVarName.typography(name)})`,
  spacing: (step: string): string => `var(${cssVarName.spacing(step)})`,
  radius: (step: string): string => `var(${cssVarName.radius(step)})`,
} as const;
