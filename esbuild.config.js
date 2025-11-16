// esbuild.config.js
// Configuration for bundling the Yield MCP server into a single file

import esbuild from 'esbuild';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

esbuild.build({
  entryPoints: ['src/index.bundle.ts'],
  bundle: true,
  platform: 'node',
  target: 'node18',
  format: 'cjs',
  outfile: 'dist/yield-mcp.bundle.cjs',
  minify: true,
  sourcemap: false,
  banner: {
    js: '#!/usr/bin/env node\n'
  },
  external: [], // Bundle everything (no externals)
  treeShaking: true,
  legalComments: 'none',
  logLevel: 'info',
  inject: ['./cjs-shim.js'], // Inject CommonJS shims
  define: {
    'import.meta.url': 'import_meta_url',
  },
}).catch((error) => {
  console.error('Build failed:', error);
  process.exit(1);
});
