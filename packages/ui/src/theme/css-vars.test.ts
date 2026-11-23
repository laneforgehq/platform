import { describe, expect, it } from 'vitest';
import type { ThemeTokens } from '@laneforge/types';
import { cssVarsFromTheme, themeStyle } from './css-vars';
import { token } from './tokens';

const baseTheme: ThemeTokens = {
  colors: {
    primary: '#ff6600',
    secondary: '#003366',
    accent: '#00b3a4',
    background: '#ffffff',
    foreground: '#111111',
    muted: '#888888',
  },
  typography: {
    fontFamilyHeading: 'Poppins, sans-serif',
    fontFamilyBody: 'Inter, sans-serif',
    baseFontSize: '16px',
  },
  spacing: { sm: '0.5rem', md: '1rem', lg: '2rem' },
  radius: { sm: '2px', md: '6px' },
};

describe('cssVarsFromTheme', () => {
  it('maps every token to a kebab-cased CSS custom property', () => {
    const vars = cssVarsFromTheme(baseTheme);
    expect(vars['--color-primary']).toBe('#ff6600');
    expect(vars['--font-family-heading']).toBe('Poppins, sans-serif');
    expect(vars['--spacing-md']).toBe('1rem');
    expect(vars['--radius-sm']).toBe('2px');
  });

  it('sanitizes values so tenant content cannot break out of a <style> block', () => {
    const malicious: ThemeTokens = {
      ...baseTheme,
      colors: { ...baseTheme.colors, primary: 'red;} </style><script>alert(1)</script>' },
    };
    const value = cssVarsFromTheme(malicious)['--color-primary'] ?? '';
    expect(value).not.toMatch(/[<>{};]/);
  });
});

describe('themeStyle', () => {
  it('renders a :root rule by default and honours a custom selector', () => {
    expect(themeStyle(baseTheme)).toMatch(/^:root \{/);
    expect(themeStyle(baseTheme, '[data-theme="x"]')).toMatch(/^\[data-theme="x"\] \{/);
  });

  // The acceptance criterion: changing a tenant's tokens changes rendered output,
  // with no change to the components or the renderer.
  it('produces different output when a tenant changes its theme tokens', () => {
    const other: ThemeTokens = {
      ...baseTheme,
      colors: { ...baseTheme.colors, primary: '#123456' },
    };
    expect(themeStyle(other)).not.toBe(themeStyle(baseTheme));
    expect(cssVarsFromTheme(other)['--color-primary']).toBe('#123456');
  });
});

describe('token accessors', () => {
  it('reference the matching custom property', () => {
    expect(token.color('primary')).toBe('var(--color-primary)');
    expect(token.font('fontFamilyHeading')).toBe('var(--font-family-heading)');
    expect(token.spacing('md')).toBe('var(--spacing-md)');
    expect(token.radius('sm')).toBe('var(--radius-sm)');
  });
});
