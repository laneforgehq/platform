import type { ThemeTokens } from '@laneforge/types';

/** Blue Mango's orange design tokens: warm orange primary with a deep-brown neutral ramp. */
export const bluemangoTheme: ThemeTokens = {
  colors: {
    primary: '#f97316',
    secondary: '#9a3412',
    accent: '#fbbf24',
    background: '#fffaf5',
    foreground: '#1c1410',
    muted: '#78655a',
  },
  typography: {
    fontFamilyHeading: "'Poppins', system-ui, sans-serif",
    fontFamilyBody: "'Inter', system-ui, sans-serif",
    baseFontSize: '16px',
  },
  spacing: { sm: '0.5rem', md: '1rem', lg: '2rem', xl: '4rem' },
  radius: { sm: '4px', md: '8px' },
};
