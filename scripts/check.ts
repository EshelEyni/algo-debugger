/**
 * npm run check
 * Validates every problem file and prints the issues.
 * Exits with code 1 if there is any error, so it can gate a build.
 */
import { problems } from '../src/problems';
import { validateAll } from '../src/engine/validate';

const results = validateAll(problems);
const errors = results.filter((r) => r.issue.level === 'error');
const warnings = results.filter((r) => r.issue.level === 'warning');

for (const p of problems) {
  const mine = results.filter((r) => r.problem === p.id);
  const cases = p.solutions.flatMap((s) => s.cases);
  const steps = cases.reduce((n, c) => n + c.steps.length, 0);
  const mark = mine.some((r) => r.issue.level === 'error') ? '✗' : mine.length ? '!' : '✓';
  const sols = p.solutions.length === 1 ? '1 solution' : `${p.solutions.length} solutions`;
  console.log(`${mark} ${p.id}  (${sols}, ${cases.length} cases, ${steps} steps)`);
  for (const { issue } of mine) {
    console.log(`    ${issue.level === 'error' ? 'ERROR' : 'warn '}  ${issue.where}: ${issue.message}`);
  }
}

console.log(`\n${problems.length} problem(s), ${errors.length} error(s), ${warnings.length} warning(s).`);
process.exit(errors.length > 0 ? 1 : 0);
