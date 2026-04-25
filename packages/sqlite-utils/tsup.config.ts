import { defineConfig } from 'tsup';

export default defineConfig({
  entry: [
    'src/index.ts',
    'src/adapters/engine/browser/sqljs.ts',
    'src/adapters/engine/browser/sqlite-wasm.ts',
    'src/adapters/engine/node/better-sqlite3.ts',
    'src/adapters/engine/node/sqljs.ts',
  ],
  format: ['esm'],
  dts: {
    compilerOptions: {
      types: [],
    },
  },
  clean: true,
  minify: true,
  external: [
    'better-sqlite3',
    '@sqlite.org/sqlite-wasm',
    'node:fs',
    'node:path',
  ],
  noExternal: ['sql.js'],
});
