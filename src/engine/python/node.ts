import { readFile } from 'node:fs/promises';
import { loadPyodide } from 'pyodide';
import { PYTHON_ENV, createPythonRuntime, getPython, pythonStatus, startPython, type PythonRuntime } from './runtime';

/** Starts Python in Node, for the tests and `npm run check`. */
export async function startPythonInNode(): Promise<PythonRuntime> {
  await startPython(async () => {
    const source = await readFile(new URL('./tracer.py', import.meta.url), 'utf8');
    return createPythonRuntime(await loadPyodide({ env: PYTHON_ENV }), source);
  });
  const python = getPython();
  if (!python) throw new Error(`Python did not start: ${JSON.stringify(pythonStatus())}`);
  return python;
}
