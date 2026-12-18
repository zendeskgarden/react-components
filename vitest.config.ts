/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { fileURLToPath } from 'node:url';

import svgr from 'vite-plugin-svgr';
import { defineConfig } from 'vitest/config';

import svgrConfig from './config/svgr.config.json' with { type: 'json' };

const coverage = { reportsDirectory: '.cache/coverage' };
const define = { PACKAGE_VERSION: JSON.stringify('version') };
const plugins = [svgr(svgrConfig as any)];

export default defineConfig({
  define,
  plugins,
  /* Resolve `include` and `setupFiles` from the repo root, whatever the working directory */
  root: fileURLToPath(new URL('.', import.meta.url)),
  test: {
    coverage,
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.ts?(x)'],
    setupFiles: ['config/vitest.setup.ts']
  }
});
