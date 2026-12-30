/**
 * Electron main process.
 *
 * - Development: loads the Vite dev server (VITE_DEV_SERVER_URL), with hot reload.
 * - Production: serves the built files in dist/ over a private "app://" protocol.
 *   A real origin (not file://) keeps BroadcastChannel working between the
 *   debugger window and the animation window.
 */
import { app, BrowserWindow, net, protocol, shell, type BrowserWindowConstructorOptions } from 'electron';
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

/** app://local/<path> → dist/<path>. Never serves files outside dist/. */
function registerAppProtocol() {
  protocol.handle('app', (request) => {
    const { pathname } = new URL(request.url);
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

/**
 * Shortcuts that a menu bar would normally give: reload, DevTools, zoom.
 * Electron shares one zoom level between windows of the same site. So the animation window
 * passes `zoom: false` and handles the zoom keys in its page (src/animation/windowZoom.ts).
 */
function addShortcuts(win: BrowserWindow, { zoom = true } = {}) {
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    const ctrl = input.control || input.meta;
    const key = input.key.toLowerCase();
    const wc = win.webContents;
    if (input.key === 'F12' || (ctrl && input.shift && key === 'i')) {
      wc.toggleDevTools();
    } else if (ctrl && key === 'r') {
      wc.reload();
    } else if (zoom && ctrl && (key === '=' || key === '+')) {
      wc.setZoomLevel(wc.getZoomLevel() + 0.5);
    } else if (zoom && ctrl && key === '-') {
      wc.setZoomLevel(wc.getZoomLevel() - 0.5);
    } else if (zoom && ctrl && key === '0') {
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
  // Coming back to the debugger also brings the animation window to the front. The debugger keeps the focus.
  win.on('focus', () => {
    if (animationWindow && !animationWindow.isMinimized()) animationWindow.moveTop();
  });
  // A minimized animation window stays minimized, until the debugger itself is restored.
  win.on('restore', () => {
    if (animationWindow?.isMinimized()) animationWindow.showInactive();
  });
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
    addShortcuts(child, { zoom: false });
    guardNavigation(child);
    // The other direction: coming back to the animation also brings the debugger to the front, just behind it.
    child.on('focus', () => {
      if (win.isMinimized()) return;
      win.moveTop();
      child.moveTop();
    });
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
