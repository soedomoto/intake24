import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: {
    compilerOptions: {
      types: [],
    },
  },
  clean: true,
  minify: true,
  external: ['better-sqlite3', 'node:fs'], // Important: Node internals must be external
  noExternal: ['sql.js'], // Bundle sql.js for the browser
});
