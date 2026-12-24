import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { FlatCompat } from '@eslint/eslintrc';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
// @ts-expect-error -- no types for this plugin
import unusedImports from 'eslint-plugin-unused-imports';

import { startUi } from './eslint.ui.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const config = [
  {
    ignores: [
      '.next',
      'next-env.d.ts',
      'node_modules',
      'dist',
      'coverage',
      'build',
      'playwright-report',
      'test-results',
      'public',
      // Vendored from the START Munich UI registry (startmunich/ui): never edited here.
      'components/ui',
      'components/blocks',
      'components/logo.tsx',
      'components/mode-toggle.tsx',
      'components/theme-provider.tsx',
      'lib/fonts.ts',
      'lib/grid.ts',
      'lib/utils.ts',
      'eslint.ui.mjs',
    ],
  },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    plugins: {
      'simple-import-sort': simpleImportSort,
      'unused-imports': unusedImports,
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      'react/no-unescaped-entities': 'warn',
      'react/jsx-no-comment-textnodes': 'warn',

      // Remove unused imports automatically
      '@typescript-eslint/no-unused-vars': 'off',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'after-used',
          argsIgnorePattern: '^_',
        },
      ],

      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
    },
  },
  {
    // .cjs scripts (preinstall hook, hygiene check) legitimately use require()
    files: ['**/*.cjs'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  {
    // next.config.js is CommonJS (module.exports + webpack's require.resolve),
    // and `@vgpu/wgsl/next` is ESM-only, so the Turbopack rule helper has to be
    // pulled in with require().
    files: ['next.config.js'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  // START Munich UI guardrails (tokens, radius, fonts, Base UI, Lucide). The site's own
  // restrictions go in through the options: ESLint keeps only the last block's entries
  // for no-restricted-imports / no-unknown-classes, so a separate block would drop them.
  ...startUi({
    css: 'app/globals.css',
    files: ['**/*.{ts,tsx}'],
    // Real classes that are not Tailwind utilities: Cloudflare Turnstile's mount point and the
    // pre-START-Munich-UI look of /newsletter (app/globals.css).
    ignore: ['^cf-turnstile$', '^theme-classic$'],
    restrictedImports: {
      // `@/lib/utils` re-exports `cn` from shadcn's `cn` package (installed by START
      // Munich UI). App code imports it from the alias so there is one place to change;
      // only the vendored registry files import 'cn' directly.
      paths: [
        {
          name: 'cn',
          message: "Import the site's `cn` helper from '@/lib/utils', not from the 'cn' package.",
        },
      ],
    },
  }),
];

export default config;
