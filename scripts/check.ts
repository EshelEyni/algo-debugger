/**
 * npm run check
 * Validates every problem file and every interview questions file, and prints the issues.
 * Exits with code 1 if there is any error, so it can gate a build.
 */
import { problems } from '../src/problems';
import { quizzes } from '../src/quiz';
import { validateAll, validatePythonSolution, validateQuizzes } from '../src/engine/validate';
import { startPythonInNode } from '../src/engine/python/node';
import { runPythonSolution } from '../src/engine/python/solution';

const results = validateAll(problems);

// The Python versions run in real Python too. It starts only when a problem has one.
const withPython = problems.filter((p) => p.solutions.some((s) => s.python));
if (withPython.length > 0) {
  const python = await startPythonInNode();
  for (const p of withPython) {
    for (const s of p.solutions) {
      if (!s.python) continue;
      const issues = validatePythonSolution(runPythonSolution(python, s.python));
      results.push(...issues.map((issue) => ({ problem: p.id, issue })));
    }
  }
}
const errors = results.filter((r) => r.issue.level === 'error');
const warnings = results.filter((r) => r.issue.level === 'warning');

for (const p of problems) {
  const mine = results.filter((r) => r.problem === p.id);
  const cases = p.solutions.flatMap((s) => s.cases);
  const steps = cases.reduce((n, c) => n + c.steps.length, 0);
  const mark = mine.some((r) => r.issue.level === 'error') ? '✗' : mine.length ? '!' : '✓';
  const sols = p.solutions.length === 1 ? '1 solution' : `${p.solutions.length} solutions`;
  const py = p.solutions.filter((s) => s.python).length;
  console.log(`${mark} ${p.id}  (${sols}, ${cases.length} cases, ${steps} steps${py ? `, ${py} in Python` : ''})`);
  for (const { issue } of mine) {
    console.log(`    ${issue.level === 'error' ? 'ERROR' : 'warn '}  ${issue.where}: ${issue.message}`);
  }
}

const quizResults = validateQuizzes(quizzes, problems);
const quizIds = Object.keys(quizzes);
if (quizIds.length > 0) console.log('\nInterview questions');
for (const id of quizIds) {
  const mine = quizResults.filter((r) => r.quiz === id);
  const mark = mine.some((r) => r.issue.level === 'error') ? '✗' : mine.length ? '!' : '✓';
  const n = quizzes[id].length;
  console.log(`${mark} ${id}  (${n} question${n === 1 ? '' : 's'})`);
  for (const { issue } of mine) {
    console.log(`    ${issue.level === 'error' ? 'ERROR' : 'warn '}  ${issue.where}: ${issue.message}`);
  }
}

const allErrors = errors.length + quizResults.filter((r) => r.issue.level === 'error').length;
const allWarnings = warnings.length + quizResults.filter((r) => r.issue.level === 'warning').length;
console.log(
  `\n${problems.length} problem(s), ${withPython.length} with Python, ${quizIds.length} quiz file(s), ${allErrors} error(s), ${allWarnings} warning(s).`,
);
process.exit(allErrors > 0 ? 1 : 0);
