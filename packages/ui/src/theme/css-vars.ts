// Turn a tenant's design tokens into CSS custom properties — the mechanism that makes
// theming config-driven (platform-architecture §5). The same components read these vars,
// so changing a tenant's theme tokens changes rendered output with no code change.
import type { ThemeTokens } from '@laneforge/types';
import { cssVarName } from './var-names';

/**
 * Strip characters a token value must never contain, so tenant-controlled values can't break
 * out of a `<style>` block or inject extra declarations/rules when `themeStyle` is rendered
 * via dangerouslySetInnerHTML. Legitimate values (colours, rem sizes, font stacks) are untouched.
 */
function sanitizeCssValue(value: string): string {
  return value.replace(/[<>{};\\]/g, '').trim();
}

/**
 * Flatten a theme into a map of CSS custom properties, e.g.
 * `{ '--color-primary': '#f60', '--spacing-md': '1rem' }`. Values are sanitized.
 */
export function cssVarsFromTheme(tokens: ThemeTokens): Record<string, string> {
  const vars: Record<string, string> = {};

  for (const [name, value] of Object.entries(tokens.colors)) {
    vars[cssVarName.color(name)] = sanitizeCssValue(value);
  }
  for (const [name, value] of Object.entries(tokens.typography)) {
    vars[cssVarName.typography(name)] = sanitizeCssValue(value);
  }
  for (const [step, value] of Object.entries(tokens.spacing)) {
    vars[cssVarName.spacing(step)] = sanitizeCssValue(value);
  }
  for (const [step, value] of Object.entries(tokens.radius)) {
    vars[cssVarName.radius(step)] = sanitizeCssValue(value);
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
