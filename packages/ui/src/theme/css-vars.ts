// Turn a tenant's design tokens into CSS custom properties — the mechanism that makes
// theming config-driven (platform-architecture §5). The same components read these vars,
// so changing a tenant's theme tokens changes rendered output with no code change.
import type { ThemeTokens } from '@laneforge/types';
import { cssVarName } from './var-names';

/**
 * Flatten a theme into a map of CSS custom properties, e.g.
 * `{ '--color-primary': '#f60', '--spacing-md': '1rem' }`.
 */
export function cssVarsFromTheme(tokens: ThemeTokens): Record<string, string> {
  const vars: Record<string, string> = {};

  for (const [name, value] of Object.entries(tokens.colors)) {
    vars[cssVarName.color(name)] = value;
  }
  for (const [name, value] of Object.entries(tokens.typography)) {
    vars[cssVarName.typography(name)] = value;
  }
  for (const [step, value] of Object.entries(tokens.spacing)) {
    vars[cssVarName.spacing(step)] = value;
  }
  for (const [step, value] of Object.entries(tokens.radius)) {
    vars[cssVarName.radius(step)] = value;
  }

  return vars;
}

/**
 * Render a theme as a CSS rule declaring its custom properties under `selector`
 * (default `:root`) — ready to drop into a `<style>` tag on the server.
 */
export function themeStyle(tokens: ThemeTokens, selector = ':root'): string {
  const body = Object.entries(cssVarsFromTheme(tokens))
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n');
  return `${selector} {\n${body}\n}`;
}
