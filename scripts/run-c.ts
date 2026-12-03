/**
 * npm run c -- <filter>
 * Builds and runs the C programs in code-solutions/.
 *
 *   npm run c                          list all solutions
 *   npm run c -- sorting               run every solution whose path contains "sorting"
 *   npm run c -- contains-duplicate    run both Contains Duplicate solutions
 *   npm run c -- all                   run every solution
 *
 * A solution is a folder with a main.c and a build.bat.
 * build.bat compiles main.c. Its "/Fe:<name>.exe" option names the program to run.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = join(import.meta.dirname, '..', 'code-solutions');

/** Every folder under code-solutions/ that holds a main.c and a build.bat. */
function findSolutions(dir: string): string[] {
  if (existsSync(join(dir, 'main.c')) && existsSync(join(dir, 'build.bat'))) return [dir];
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) => findSolutions(join(dir, entry.name)));
}

/** Path shown to the user, with forward slashes: arrays-and-hashing/contains-duplicate/sorting */
const label = (dir: string) => relative(root, dir).replaceAll('\\', '/');

const solutions = findSolutions(root).sort();
const filter = process.argv[2]?.replaceAll('\\', '/').toLowerCase();

if (!filter) {
  console.log('Solutions in code-solutions/:\n');
  for (const dir of solutions) console.log(`  ${label(dir)}`);
  console.log('\nRun one:   npm run c -- sorting');
  console.log('Run all:   npm run c -- all');
  process.exit(0);
}

const matches = filter === 'all' ? solutions : solutions.filter((dir) => label(dir).includes(filter));
if (matches.length === 0) {
  console.error(`No solution matches "${filter}". Run "npm run c" to list them.`);
  process.exit(1);
}

let failed = 0;
for (const dir of matches) {
  console.log(`\n===== ${label(dir)} =====`);

  // Pass the full path: cmd may not look in the current folder for build.bat.
  const build = spawnSync('cmd.exe', ['/c', join(dir, 'build.bat')], { cwd: dir, stdio: 'inherit' });
  const exeName = /\/Fe:(\S+\.exe)/i.exec(readFileSync(join(dir, 'build.bat'), 'utf8'))?.[1];
  if (build.status !== 0 || !exeName || !existsSync(join(dir, exeName))) {
    console.error('Build failed.');
    failed++;
    continue;
  }

  const run = spawnSync(join(dir, exeName), { cwd: dir, stdio: 'inherit' });
  if (run.status !== 0) failed++;
}

if (matches.length > 1) {
  console.log(`\n${matches.length - failed}/${matches.length} solutions passed`);
}
process.exit(failed === 0 ? 0 : 1);
