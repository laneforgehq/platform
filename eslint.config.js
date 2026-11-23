// Root ESLint flat config — lints the whole workspace from the repo root.
// The shared rules live in @laneforge/config so every surface stays in lockstep;
// here we add repo-root ignores for vendored, non-source trees.
import base from '@laneforge/config/eslint';

export default [
  {
    ignores: [
      '.agents/**',
      '.claude/**',
      // Next build output + Payload-generated files (route group, importMap, generated types).
      '**/.next/**',
      'cms/payload/src/app/(payload)/**',
      'cms/payload/src/migrations/**',
      '**/next-env.d.ts',
      '**/payload-types.generated.ts',
    ],
  },
  ...base,
];
