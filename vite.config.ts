import { createReadStream, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const PYODIDE = fileURLToPath(new URL('./node_modules/pyodide/', import.meta.url));
const { version } = JSON.parse(readFileSync(path.join(PYODIDE, 'package.json'), 'utf8')) as { version: string };
/** The version is in the path, so browsers can keep the files forever. */
const PYODIDE_DIR = `pyodide/${version}`;
const PYODIDE_FILES: Record<string, string> = {
  'pyodide.mjs': 'text/javascript',
  'pyodide.asm.mjs': 'text/javascript',
  'pyodide.asm.wasm': 'application/wasm',
  'python_stdlib.zip': 'application/zip',
  'pyodide-lock.json': 'application/json',
};

/** Serves Python (Pyodide) from node_modules in development, and copies it into dist/ on build. */
function pyodide(): Plugin {
  return {
    name: 'algo-pyodide',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req.url ?? '').split('?')[0];
        const name = url.startsWith(`/${PYODIDE_DIR}/`) ? path.posix.basename(url) : '';
        const type = PYODIDE_FILES[name];
        if (!type) return next();
        res.setHeader('Content-Type', type);
        createReadStream(path.join(PYODIDE, name)).pipe(res);
      });
    },
    generateBundle() {
      for (const name of Object.keys(PYODIDE_FILES)) {
        this.emitFile({ type: 'asset', fileName: `${PYODIDE_DIR}/${name}`, source: readFileSync(path.join(PYODIDE, name)) });
      }
    },
  };
}

// Two pages: the debugger (index.html) and the animation window (animation.html).
export default defineConfig({
  plugins: [react(), pyodide()],
  define: { __PYODIDE_DIR__: JSON.stringify(PYODIDE_DIR) },
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        animation: fileURLToPath(new URL('./animation.html', import.meta.url)),
      },
    },
  },
});
