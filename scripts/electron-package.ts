/**
 * npm run electron:package
 * Builds a desktop app for this computer's OS into release/.
 * On Windows: release/Algo Debugger-win32-x64/AlgoDebugger.exe
 *
 * The app needs only the built files. React and Motion are already
 * bundled into dist/, so node_modules is left out.
 */
import { packager } from '@electron/packager';
import { existsSync } from 'node:fs';

for (const required of ['dist/index.html', 'dist/animation.html', 'dist-electron/main.js']) {
  if (!existsSync(required)) {
    throw new Error(`Missing ${required}. Run "npm run build" and "npm run electron:compile" first.`);
  }
}

const keep = (p: string) =>
  p === '' || p === '/package.json' || p === '/dist' || p.startsWith('/dist/') || p === '/dist-electron' || p.startsWith('/dist-electron/');

const paths = await packager({
  dir: '.',
  name: 'Algo Debugger',
  executableName: 'AlgoDebugger',
  appVersion: '0.1.0',
  // No extension: packager picks build/icon.ico on Windows and build/icon.icns on macOS.
  icon: 'build/icon',
  out: 'release',
  overwrite: true,
  asar: true,
  prune: false,
  ignore: (p: string) => !keep(p),
  win32metadata: {
    CompanyName: 'Algo Debugger',
    FileDescription: 'Algo Debugger',
    ProductName: 'Algo Debugger',
  },
});

console.log('\nPackaged app:');
for (const p of paths) console.log(`  ${p}`);
