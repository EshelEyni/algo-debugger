/**
 * User data: everything the app remembers between runs.
 * For example: the last problem and solution you had open, breakpoints, watches,
 * progress, quiz scores, panel sizes.
 *
 * It lives only in the browser's localStorage, under one key. Nothing is sent to a server
 * or written to a file, so each person's data stays in their own browser.
 *
 * Reads come from memory, so they are synchronous. Writes update memory at once
 * and reach localStorage shortly after.
 *
 * Nothing here may break the app. If storage is blocked, empty or holds bad JSON,
 * the app starts with no saved data. Callers still check the shape of every value they read.
 */

/** localStorage key that holds all user data, as one JSON object. */
const STORAGE_KEY = 'algo-debugger:user-data';
/** Keys that older versions kept in localStorage, one per setting. */
const LEGACY_PREFIX = 'algo-debugger:';
const SAVE_DELAY = 200;

type Data = Record<string, unknown>;

let data: Data = {};
let timer: ReturnType<typeof setTimeout> | undefined;
let dirty = false;

const isRecord = (x: unknown): x is Data => !!x && typeof x === 'object' && !Array.isArray(x);

/** localStorage, or null when it does not exist or is blocked (e.g. some privacy modes). */
function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** Settings that older versions kept in localStorage, one key each. Imported once, so nothing is lost. */
function readLegacy(store: Storage): Data {
  const out: Data = {};
  try {
    for (let i = 0; i < store.length; i++) {
      const key = store.key(i);
      if (!key?.startsWith(LEGACY_PREFIX) || key === STORAGE_KEY) continue;
      const raw = store.getItem(key);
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

/** The saved object, or null when there is none or it is not a valid JSON object. */
function readSaved(store: Storage): Data | null {
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** Loads the user data. Call once, before the first render. Never throws. */
export function loadUserData(): void {
  const store = storage();
  if (!store) {
    data = {};
    return;
  }
  const saved = readSaved(store);
  if (saved) {
    data = saved;
    return;
  }
  // Nothing saved yet, or the saved value was broken: start from older settings, if any.
  data = readLegacy(store);
  if (Object.keys(data).length > 0) save();
}

/** A stored value, or undefined. Callers check its shape: the value can be anything. */
export function getUserData(key: string): unknown {
  return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : undefined;
}

/** Stores a value. `undefined` removes the key. */
export function setUserData(key: string, value: unknown): void {
  if (value === undefined) {
    if (!(key in data)) return;
    const { [key]: _removed, ...rest } = data;
    data = rest;
  } else {
    try {
      if (JSON.stringify(data[key]) === JSON.stringify(value)) return;
    } catch {
      // A value that cannot be turned into JSON is not saved.
      return;
    }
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
  try {
    storage()?.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage may be blocked or full. Data then lasts for this session only.
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flush);
}
