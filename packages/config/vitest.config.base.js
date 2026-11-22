// @laneforge/config — shared Vitest config (ticket #3, conventions §8).
// Packages extend this from their own vitest.config.ts once they ship tests.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    // Co-located tests anywhere in a package (conventions §6/§8), not only under src/.
    include: ['**/*.test.{ts,tsx}'],
    passWithNoTests: true,
  },
});
