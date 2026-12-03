/**
 * User data: everything the app remembers between runs, in one local JSON file.
 * For example: the last problem and solution you had open, breakpoints, watches,
 * progress, panel sizes.
 *
 * Where the file lives:
 * - `npm run dev` and `npm run electron:dev`: `user-data.json` in the project folder.
 *   The Vite dev server reads and writes it (see vite.config.ts).
 * - The packaged Electron app: `user-data.json` in the app's data folder
 *   (on Windows, `%APPDATA%\Algo Debugger`). electron/main.ts reads and writes it.
 * - Anywhere else (e.g. a static host): localStorage, as a fallback.
 *
 * The file is read once, before the app renders. After that, reads come from memory,
 * so they are synchronous. Writes update memory at once and reach the file shortly after.
 */

export const USER_DATA_ENDPOINT = '/__user-data';

/** localStorage key for the fallback, when no file is available. */
const FALLBACK_KEY = 'algo-debugger:user-data';
/** Keys that older versions kept in localStorage, one per setting. */
const LEGACY_PREFIX = 'algo-debugger:';
const SAVE_DELAY = 200;

type Data = Record<string, unknown>;

let data: Data = {};
let backend: 'file' | 'local' = 'local';
let timer: ReturnType<typeof setTimeout> | undefined;
let dirty = false;

const isRecord = (x: unknown): x is Data => !!x && typeof x === 'object' && !Array.isArray(x);

/** Settings that older versions kept in localStorage. Imported once, so nothing is lost. */
function readLegacy(): Data {
  const out: Data = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(LEGACY_PREFIX) || key === FALLBACK_KEY) continue;
      const raw = localStorage.getItem(key);
      if (raw === null) continue;
      try {
        out[key.slice(LEGACY_PREFIX.length)] = JSON.parse(raw);
      } catch {
        // A few values were plain strings, not JSON.
        out[key.slice(LEGACY_PREFIX.length)] = raw;
      }
    }
  } catch {
    // Storage may be blocked.
  }
  return out;
}

function readFallback(): Data | null {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** Fetches the file. Returns null when the file does not exist yet. Throws when there is no file backend. */
async function fetchFile(): Promise<Data | null> {
  const res = await fetch(USER_DATA_ENDPOINT, { cache: 'no-store' });
  // A static host answers unknown paths with index.html, so check the type too.
  if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) {
    throw new Error('No user data endpoint');
  }
  const parsed: unknown = await res.json();
  return isRecord(parsed) ? parsed : null;
}

/** Loads the user data. Call once, before the first render. */
export async function loadUserData(): Promise<void> {
  try {
    const fromFile = await fetchFile();
    backend = 'file';
    if (fromFile) {
      data = fromFile;
      return;
    }
    // No file yet: start from what this browser already has.
    data = readFallback() ?? readLegacy();
  } catch {
    backend = 'local';
    data = readFallback() ?? readLegacy();
  }
  if (Object.keys(data).length > 0) save();
}

/** A stored value, or undefined. Callers check its shape: the file can be edited by hand. */
export function getUserData(key: string): unknown {
  return data[key];
}

/** Stores a value. `undefined` removes the key. */
export function setUserData(key: string, value: unknown): void {
  if (value === undefined) {
    if (!(key in data)) return;
    const { [key]: _removed, ...rest } = data;
    data = rest;
  } else {
    if (JSON.stringify(data[key]) === JSON.stringify(value)) return;
    data = { ...data, [key]: value };
  }
  save();
}

function save() {
  dirty = true;
  clearTimeout(timer);
  timer = setTimeout(flush, SAVE_DELAY);
}

function flush() {
  clearTimeout(timer);
  if (!dirty) return;
  dirty = false;
  const body = JSON.stringify(data, null, 2);
  if (backend === 'file') {
    // keepalive lets the last save finish while the page closes.
    fetch(USER_DATA_ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
      keepalive: body.length < 60_000,
    }).catch(() => {
      // The dev server may be gone. Try again on the next change.
      dirty = true;
    });
  } else {
    try {
      localStorage.setItem(FALLBACK_KEY, body);
    } catch {
      // Storage may be blocked. Data then lasts for this session only.
    }
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flush);
}
