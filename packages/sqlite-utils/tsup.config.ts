import type { PluginBuild } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'tsup';

// @ts-expect-error - import.meta is valid in ES modules (browser context)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Plugin to handle .wasm?url imports
const wasmUrlPlugin = {
  name: 'wasm-url',
  setup(build: PluginBuild) {
    build.onResolve({ filter: /\.wasm\?url$/ }, (args: any) => {
      const cleanPath = args.path.replace('?url', '');

      // For sql.js imports, find in workspace node_modules/.pnpm
      if (cleanPath.startsWith('sql.js/')) {
        // Navigate to workspace root node_modules
        const workspaceRoot = path.resolve(__dirname, '../..');
        const nodeModulesDir = path.join(workspaceRoot, 'node_modules');
        const pnpmDir = path.join(nodeModulesDir, '.pnpm');

        // Find the sql.js pnpm directory
        try {
          const pnpmDirs = fs.readdirSync(pnpmDir).filter(d => d.startsWith('sql.js@'));
          if (pnpmDirs.length > 0) {
            const wasmPath = path.join(
              pnpmDir,
              pnpmDirs[0],
              'node_modules/sql.js',
              cleanPath.replace('sql.js/', ''),
            );
            return { path: wasmPath, namespace: 'wasm-url' };
          }
        }
        catch (e) {
          console.error('Error resolving sql.js:', e);
        }
      }

      return {
        path: path.resolve(args.resolveDir, cleanPath),
        namespace: 'wasm-url',
      };
    });

    build.onLoad({ filter: /\.wasm$/, namespace: 'wasm-url' }, (args: any) => {
      if (!fs.existsSync(args.path)) {
        throw new Error(`WASM file not found: ${args.path}`);
      }
      const wasmData = fs.readFileSync(args.path);
      const base64 = wasmData.toString('base64');
      const dataUrl = `data:application/wasm;base64,${base64}`;

      return {
        contents: `export default "${dataUrl}";`,
        loader: 'js',
      };
    });
  },
};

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
  esbuildPlugins: [wasmUrlPlugin],
});
