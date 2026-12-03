/**
 * Electron main process.
 *
 * - Development: loads the Vite dev server (VITE_DEV_SERVER_URL), with hot reload.
 * - Production: serves the built files in dist/ over a private "app://" protocol.
 *   A real origin (not file://) keeps BroadcastChannel working between the
 *   debugger window and the animation window.
 */
import { app, BrowserWindow, net, protocol, shell, type BrowserWindowConstructorOptions } from 'electron';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(here, '..', 'dist');
const DEV_URL = process.env.VITE_DEV_SERVER_URL;
const APP_ORIGIN = 'app://local';
const START_URL = DEV_URL ? new URL('index.html', DEV_URL).toString() : `${APP_ORIGIN}/index.html`;
const ORIGIN = new URL(START_URL).origin;

const BACKGROUND = '#1e1f22';

// Window and taskbar icon. Vite copies public/ into dist/ on build.
// (The .exe icon itself comes from build/icon.ico, set in scripts/electron-package.ts.)
const ICON = path.join(here, '..', DEV_URL ? 'public' : 'dist', 'app-icon.png');

// Must run before the app is ready.
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

/**
 * The user data file (see src/debugger/userData.ts), in the app's data folder.
 * In development the Vite dev server serves it instead, from the project folder.
 */
const USER_DATA_ENDPOINT = '/__user-data';
const userDataFile = () => path.join(app.getPath('userData'), 'user-data.json');

async function handleUserData(request: Request): Promise<Response> {
  const json = (status: number, body: string) =>
    new Response(body, { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  if (request.method === 'GET') {
    try {
      return json(200, await readFile(userDataFile(), 'utf8'));
    } catch {
      return json(200, 'null');
    }
  }
  if (request.method === 'POST') {
    try {
      const text = await request.text();
      JSON.parse(text);
      const file = userDataFile();
      await mkdir(path.dirname(file), { recursive: true });
      // Write to a temp file first, so a crash never leaves half a file.
      await writeFile(`${file}.tmp`, text + '\n');
      await rename(`${file}.tmp`, file);
      return json(200, 'true');
    } catch (err) {
      return json(400, JSON.stringify(String(err)));
    }
  }
  return json(405, 'null');
}

/** app://local/<path> → dist/<path>. Never serves files outside dist/. */
function registerAppProtocol() {
  protocol.handle('app', (request) => {
    const { pathname } = new URL(request.url);
    if (pathname === USER_DATA_ENDPOINT) return handleUserData(request);
    const rel = decodeURIComponent(pathname === '/' ? '/index.html' : pathname);
    const file = path.normalize(path.join(DIST, rel));
    const inside = path.relative(DIST, file);
    if (inside.startsWith('..') || path.isAbsolute(inside)) {
      return new Response('Not found', { status: 404 });
    }
    return net.fetch(pathToFileURL(file).toString());
  });
}

const secureWebPreferences: BrowserWindowConstructorOptions['webPreferences'] = {
  contextIsolation: true,
  nodeIntegration: false,
  sandbox: true,
};

let mainWindow: BrowserWindow | null = null;
let animationWindow: BrowserWindow | null = null;

function isOurPage(url: string) {
  try {
    return new URL(url).origin === ORIGIN;
  } catch {
    return false;
  }
}

function openExternal(url: string) {
  if (/^https?:\/\//.test(url)) void shell.openExternal(url);
}

/** Shortcuts that a menu bar would normally give: reload, DevTools, zoom. */
function addShortcuts(win: BrowserWindow) {
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    const ctrl = input.control || input.meta;
    const key = input.key.toLowerCase();
    const wc = win.webContents;
    if (input.key === 'F12' || (ctrl && input.shift && key === 'i')) {
      wc.toggleDevTools();
    } else if (ctrl && key === 'r') {
      wc.reload();
    } else if (ctrl && (key === '=' || key === '+')) {
      wc.setZoomLevel(wc.getZoomLevel() + 0.5);
    } else if (ctrl && key === '-') {
      wc.setZoomLevel(wc.getZoomLevel() - 0.5);
    } else if (ctrl && key === '0') {
      wc.setZoomLevel(0);
    } else {
      return;
    }
    event.preventDefault();
  });
}

/** Keep every window inside our app. External links open in the real browser. */
function guardNavigation(win: BrowserWindow) {
  win.webContents.on('will-navigate', (event, url) => {
    if (!isOurPage(url)) {
      event.preventDefault();
      openExternal(url);
    }
  });
}

function createMainWindow() {
  const win = new BrowserWindow({
    width: 1500,
    height: 920,
    minWidth: 980,
    minHeight: 620,
    title: 'Algo Debugger',
    icon: ICON,
    backgroundColor: BACKGROUND,
    show: false,
    webPreferences: secureWebPreferences,
  });
  // No menu bar: on Windows, F10 would otherwise jump to the menu instead of stepping.
  win.removeMenu();
  win.once('ready-to-show', () => win.show());
  addShortcuts(win);
  guardNavigation(win);

  // "Open animation" calls window.open(). Allow only our animation page.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (!isOurPage(url) || !new URL(url).pathname.endsWith('/animation.html')) {
      openExternal(url);
      return { action: 'deny' };
    }
    if (animationWindow && !animationWindow.isDestroyed()) {
      if (animationWindow.isMinimized()) animationWindow.restore();
      animationWindow.focus();
      return { action: 'deny' };
    }
    return {
      action: 'allow',
      overrideBrowserWindowOptions: {
        width: 1100,
        height: 720,
        minWidth: 640,
        minHeight: 480,
        title: 'Animation · Algo Debugger',
        icon: ICON,
        backgroundColor: '#16171b',
        autoHideMenuBar: true,
        webPreferences: secureWebPreferences,
      },
    };
  });

  win.webContents.on('did-create-window', (child) => {
    animationWindow = child;
    child.removeMenu();
    addShortcuts(child);
    guardNavigation(child);
    child.webContents.setWindowOpenHandler(({ url }) => {
      openExternal(url);
      return { action: 'deny' };
    });
    child.on('closed', () => {
      animationWindow = null;
    });
  });

  // Closing the debugger closes the whole app, including the animation window.
  win.on('closed', () => {
    mainWindow = null;
    app.quit();
  });

  void win.loadURL(START_URL);
  return win;
}

// One instance only. Launching again focuses the open window.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  // Windows groups taskbar buttons and shows the icon by this id.
  if (process.platform === 'win32') app.setAppUserModelId('com.algodebugger.app');

  void app.whenReady().then(() => {
    if (!DEV_URL) registerAppProtocol();
    mainWindow = createMainWindow();
  });

  app.on('window-all-closed', () => app.quit());
}
