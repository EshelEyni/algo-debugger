/**
 * npm run electron:install   (Windows only)
 * Packages the latest code and installs it, so the taskbar pin always opens the newest version.
 *
 * 1. Closes Algo Debugger if it is running (its files are locked while it runs).
 * 2. Replaces %LOCALAPPDATA%\Programs\Algo Debugger with release\Algo Debugger-win32-x64.
 * 3. Creates or updates the Start menu shortcut "Algo Debugger".
 * 4. Opens the installed app. Skip this with: npm run electron:install -- --no-launch
 *
 * The install path never changes, so a taskbar pin keeps working after every update.
 */
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';

const APP_NAME = 'Algo Debugger';
const EXE = 'AlgoDebugger.exe';
const SOURCE = path.resolve('release', `${APP_NAME}-win32-x64`);

if (process.platform !== 'win32') {
  console.log('electron:install supports Windows only. On other systems, use the folder in release/.');
  process.exit(0);
}

const { LOCALAPPDATA, APPDATA } = process.env;
if (!LOCALAPPDATA || !APPDATA) throw new Error('LOCALAPPDATA or APPDATA is not set.');

const DEST = path.join(LOCALAPPDATA, 'Programs', APP_NAME);
const exePath = path.join(DEST, EXE);
const shortcut = path.join(APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs', `${APP_NAME}.lnk`);

if (!existsSync(path.join(SOURCE, EXE))) {
  throw new Error(`Missing ${path.join(SOURCE, EXE)}. Run "npm run electron:package" first.`);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function isRunning(): boolean {
  const r = spawnSync('tasklist', ['/FI', `IMAGENAME eq ${EXE}`, '/NH'], { encoding: 'utf8' });
  return (r.stdout ?? '').toLowerCase().includes(EXE.toLowerCase());
}

async function waitUntilClosed(): Promise<boolean> {
  for (let i = 0; i < 20 && isRunning(); i++) await sleep(250);
  return !isRunning();
}

/** Close politely first (like clicking ×), then force it if it does not close. */
async function closeRunningApp() {
  if (!isRunning()) return;
  console.log('Closing the running app…');
  spawnSync('taskkill', ['/IM', EXE], { stdio: 'ignore' });
  if (await waitUntilClosed()) return;
  spawnSync('taskkill', ['/IM', EXE, '/F', '/T'], { stdio: 'ignore' });
  if (!(await waitUntilClosed())) throw new Error(`Could not close ${EXE}. Close it yourself and run this again.`);
}

/** WScript.Shell creates the .lnk. -EncodedCommand keeps non-English path characters intact. */
function writeStartMenuShortcut() {
  const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
  const script = [
    `$s = (New-Object -ComObject WScript.Shell).CreateShortcut(${q(shortcut)})`,
    `$s.TargetPath = ${q(exePath)}`,
    `$s.WorkingDirectory = ${q(DEST)}`,
    `$s.IconLocation = ${q(`${exePath},0`)}`,
    `$s.Description = 'Step-by-step C debugger with a live algorithm animation'`,
    `$s.Save()`,
  ].join('\n');
  const encoded = Buffer.from(script, 'utf16le').toString('base64');
  const r = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', encoded], { encoding: 'utf8' });
  if (r.status !== 0) console.warn(`Could not write the Start menu shortcut:\n${r.stderr}`);
}

await closeRunningApp();

console.log(`Installing to ${DEST}`);
rmSync(DEST, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
cpSync(SOURCE, DEST, { recursive: true });

writeStartMenuShortcut();
console.log(`Start menu shortcut: ${shortcut}`);

if (!process.argv.includes('--no-launch')) {
  const env: NodeJS.ProcessEnv = { ...process.env };
  // Inside an Electron-based terminal (like VS Code) this flag would make the app run as plain Node.
  delete env.ELECTRON_RUN_AS_NODE;
  spawn(exePath, [], { cwd: DEST, env, detached: true, stdio: 'ignore' }).unref();
  console.log('Opened Algo Debugger.');
}

console.log('\nDone. Pin it once (right-click its taskbar icon → Pin to taskbar). The pin keeps working after every update.');
