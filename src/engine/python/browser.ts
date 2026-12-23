import type { loadPyodide } from 'pyodide';
import tracerSource from './tracer.py?raw';
import { PYTHON_ENV, createPythonRuntime, startPython } from './runtime';

/** Starts Python in the browser. The files are served by the app itself (see vite.config.ts), so it works offline. */
export function startPythonInBrowser(): Promise<void> {
  return startPython(async () => {
    const base = new URL(`${import.meta.env.BASE_URL}${__PYODIDE_DIR__}/`, location.href).href;
    const mod = (await import(/* @vite-ignore */ `${base}pyodide.mjs`)) as { loadPyodide: typeof loadPyodide };
    return createPythonRuntime(await mod.loadPyodide({ indexURL: base, env: PYTHON_ENV }), tracerSource);
  });
}
