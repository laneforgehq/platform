// Shared Vitest base from @laneforge/config, plus the automatic JSX runtime so the TSX
// modules render without an explicit React import (matches the app's `jsx` setting).
import { mergeConfig } from 'vitest/config';
import base from '@laneforge/config/vitest';

export default mergeConfig(base, {
  esbuild: { jsx: 'automatic', jsxImportSource: 'react' },
});
