/**
 * npm run electron:start
 * Runs the production build (dist/) in Electron, without packaging.
 */
import { spawn } from 'node:child_process';

const electronPath = (await import('electron')).default as unknown as string;
const env: NodeJS.ProcessEnv = { ...process.env };
// If this shell runs inside another Electron app, this flag would turn Electron into plain Node.
delete env.ELECTRON_RUN_AS_NODE;
delete env.VITE_DEV_SERVER_URL;

const child = spawn(electronPath, ['.', ...process.argv.slice(2)], { stdio: 'inherit', env });
child.on('close', (code) => process.exit(code ?? 0));
