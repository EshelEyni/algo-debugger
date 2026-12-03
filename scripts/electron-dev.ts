/**
 * npm run electron:dev
 * Starts the Vite dev server, then opens Electron on it.
 * Edits in src/ hot-reload inside the Electron window.
 * Closing the app stops the dev server.
 */
import { spawn } from 'node:child_process';
import { createServer } from 'vite';

const server = await createServer();
await server.listen();
const url = server.resolvedUrls?.local[0];
if (!url) throw new Error('Vite did not report a local URL.');
server.printUrls();

// The `electron` package exports the path to its binary when used from Node.
const electronPath = (await import('electron')).default as unknown as string;

const env: NodeJS.ProcessEnv = { ...process.env, VITE_DEV_SERVER_URL: url };
// If this shell runs inside another Electron app, this flag would turn Electron into plain Node.
delete env.ELECTRON_RUN_AS_NODE;

// Extra arguments go to Electron, e.g. npm run electron:dev -- --remote-debugging-port=9222
const child = spawn(electronPath, ['.', ...process.argv.slice(2)], { stdio: 'inherit', env });

const stop = async (code: number) => {
  await server.close();
  process.exit(code);
};
child.on('close', (code) => void stop(code ?? 0));
process.on('SIGINT', () => child.kill());
process.on('SIGTERM', () => child.kill());
