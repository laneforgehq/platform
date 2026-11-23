// @laneforge/config — shared ESLint flat config (ticket #3).
// Consumed by the root eslint.config.js, which lints the whole workspace.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import importPlugin from 'eslint-plugin-import';
import boundaries from 'eslint-plugin-boundaries';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

// Workspace layout → boundary element types (ports-and-adapters, conventions §5/§6).
// `mode: 'full'` matches the whole (resolved) file path, so classification works
// whether the import is relative or resolved from a @laneforge/* alias.
const BOUNDARY_ELEMENTS = [
  { type: 'types', pattern: '**/packages/types/**', mode: 'full' },
  { type: 'core', pattern: '**/packages/core/**', mode: 'full' },
  { type: 'adapters', pattern: '**/packages/adapters/**', mode: 'full' },
  { type: 'ui', pattern: '**/packages/ui/**', mode: 'full' },
  { type: 'blocks', pattern: '**/packages/blocks/**', mode: 'full' },
  { type: 'config', pattern: '**/packages/config/**', mode: 'full' },
  { type: 'app', pattern: '**/apps/*/**', mode: 'full' },
  { type: 'cms', pattern: '**/cms/*/**', mode: 'full' },
  { type: 'tenant', pattern: '**/tenants/*/**', mode: 'full' },
];

// Dependency direction (one-way): apps/cms compose everything; core holds domain
// logic and imports no UI; ui/blocks see only shared types; types is a leaf.
// Each element may always import its own type (intra-package imports), plus the
// elements below it in the one-way direction.
const BOUNDARY_RULES = [
  // Frontend apps compose everything, including the Payload (cms) local API/types.
  {
    from: ['app'],
    allow: ['app', 'cms', 'types', 'core', 'adapters', 'ui', 'blocks', 'config', 'tenant'],
  },
  // The Payload backend gets no frontend (no ui/blocks, no app) — backend has no UI (§5).
  { from: ['cms'], allow: ['cms', 'types', 'core', 'adapters', 'config', 'tenant'] },
  { from: ['core'], allow: ['core', 'types', 'adapters'] },
  { from: ['adapters'], allow: ['adapters', 'types'] },
  { from: ['ui'], allow: ['ui', 'types'] },
  { from: ['blocks'], allow: ['blocks', 'types', 'ui'] },
  { from: ['tenant'], allow: ['tenant', 'types'] },
  { from: ['types'], allow: ['types'] },
  { from: ['config'], allow: ['config'] },
];

export default tseslint.config(
  {
    // Not source — never linted.
    ignores: [
      '**/dist/**',
      '**/.next/**',
      '**/coverage/**',
      '**/node_modules/**',
      '**/.turbo/**',
      '**/*.config.js',
      '**/*.config.ts',
      '**/eslint.config.js',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx,js,jsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.node, ...globals.browser },
    },
    plugins: { import: importPlugin, boundaries },
    settings: {
      'boundaries/elements': BOUNDARY_ELEMENTS,
      'boundaries/ignore': ['**/*.test.{ts,tsx}'],
      // Resolve @laneforge/* aliases to their src entry so boundaries can classify
      // cross-package imports. tsconfig.eslint.json maps the aliases (lint runs from root).
      'import/resolver': {
        typescript: { project: 'tsconfig.eslint.json' },
        node: true,
      },
    },
    rules: {
      // Type safety — no escape hatches (conventions §2).
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      // Use the shared logger, never console (conventions §2/§7).
      'no-console': 'error',
      'prefer-const': 'error',
      'no-var': 'error',
      // Barrel imports only — no deep reaching into a package's internals (§6).
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@laneforge/*/*', '!@laneforge/config/*'],
              message: 'Import from the package root (@laneforge/<pkg>), not a deep internal path.',
            },
          ],
        },
      ],
      // Import hygiene (resolver-free rules only — no-unresolved/no-cycle need a resolver).
      'import/no-duplicates': 'error',
      'import/first': 'error',
      'import/newline-after-import': 'error',
      // One-way dependency direction between workspace blocks (§5).
      'boundaries/element-types': ['error', { default: 'disallow', rules: BOUNDARY_RULES }],
    },
  },
  // Tests may use dev-only niceties.
  {
    files: ['**/*.test.{ts,tsx}'],
    rules: { 'no-console': 'off' },
  },
  // Prettier owns formatting — turn off any conflicting stylistic rules (must be last).
  prettier,
);
