import { solutionFile, type Problem, type Solution } from '../types/trace';
import type { QuizQuestion } from '../types/quiz';
import { ROADMAP } from '../problems/roadmap';
import { sameValue } from './format';
import { LANGUAGES, type LanguageTools } from './language';

/**
 * Checks a problem file for mistakes. Run it with `npm run check`.
 * The debugger also shows these issues in the left panel.
 *
 * The steps come from really running the code, so the main checks are:
 * did the code run without an error, and did it return the expected answer?
 */

export interface Issue {
  level: 'error' | 'warning';
  where: string;
  message: string;
}

export function validateProblem(p: Problem): Issue[] {
  const issues: Issue[] = [];
  const err = (where: string, message: string) => issues.push({ level: 'error', where, message });
  const warn = (where: string, message: string) => issues.push({ level: 'warning', where, message });

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id)) {
    err('id', `"${p.id}" must be lowercase words joined by dashes.`);
  }
  // The explorer finds a problem by its roadmap id. A different id lists it at the end, under its own topic.
  const planned = ROADMAP.find((r) => r.id === p.id);
  if (!planned) {
    warn('id', `"${p.id}" is not a NeetCode 150 id. Copy the id from src/problems/roadmap.ts.`);
  } else {
    if (p.title !== planned.title) warn('title', `The roadmap calls it "${planned.title}".`);
    if (p.category !== planned.category) warn('category', `The roadmap lists it under "${planned.category}".`);
    if (p.difficulty !== planned.difficulty) warn('difficulty', `The roadmap says ${planned.difficulty}.`);
  }

  if (!Array.isArray(p.solutions) || p.solutions.length === 0) {
    err('solutions', 'Add at least one solution.');
    return issues;
  }
  const files = new Set<string>();
  p.solutions.forEach((s, i) => {
    // With one solution the messages read as before. With several, each one names its solution.
    const prefix = p.solutions.length > 1 ? `solution "${s.name}", ` : '';
    if (!s.name || !s.name.trim()) {
      err(`solution ${i + 1}`, 'name is empty.');
    } else {
      const file = solutionFile(s);
      if (files.has(file)) err(`solution "${s.name}"`, `Another solution has the same file name (${file}). Pick a different name.`);
      files.add(file);
    }
    validateSolution(s, prefix, err, warn);
  });

  return issues;
}

/**
 * Checks the Python run of one solution, with the same rules as the JavaScript one.
 * Python must be running, because the expressions are parsed and evaluated by Python itself.
 */
export function validatePythonSolution(s: Solution): Issue[] {
  const issues: Issue[] = [];
  validateSolution(
    s,
    `solution "${s.name}" in Python, `,
    (where, message) => issues.push({ level: 'error', where, message }),
    (where, message) => issues.push({ level: 'warning', where, message }),
    LANGUAGES.python,
  );
  return issues;
}

type Report = (where: string, message: string) => void;

/** Checks one solution: its code, expressions and every recorded step. */
function validateSolution(
  p: Solution,
  prefix: string,
  rawErr: Report,
  rawWarn: Report,
  { evalExpr, syntaxError, formatValue }: LanguageTools = LANGUAGES.javascript,
) {
  const err: Report = (where, message) => rawErr(prefix + where, message);
  const warn: Report = (where, message) => rawWarn(prefix + where, message);
  const lines = p.code.split('\n');

  if (!p.code.includes(p.functionName)) {
    err('functionName', `"${p.functionName}" does not appear in the code.`);
  }
  for (const [field, list] of [
    ['watch', p.watch],
    ['iterationColumns', p.iterationColumns],
  ] as const) {
    for (const expr of list) {
      const e = syntaxError(expr);
      if (e) err(field, `Cannot parse "${expr}": ${e}.`);
    }
  }
  if (p.cases.length === 0) err('cases', 'Add at least one test case.');

  p.cases.forEach((c, ci) => {
    const where = (si?: number) => `case ${ci + 1} "${c.name}"${si === undefined ? '' : `, step ${si + 1}`}`;
    if (c.steps.length === 0) {
      err(where(), 'Has no steps.');
      return;
    }

    let lastIteration = 0;
    c.steps.forEach((s, si) => {
      const at = where(si);
      if (!Number.isInteger(s.line) || s.line < 1 || s.line > lines.length) {
        err(at, `line ${s.line} is outside the code (1 to ${lines.length}).`);
      } else if (lines[s.line - 1].trim() === '') {
        warn(at, `line ${s.line} is a blank line.`);
      }
      if (s.iteration !== undefined) {
        if (!Number.isInteger(s.iteration) || s.iteration < 1) err(at, `iteration must be 1 or more.`);
        if (s.iteration < lastIteration) err(at, `iteration goes backward (${lastIteration} → ${s.iteration}).`);
        lastIteration = s.iteration;
      }
      if (!s.note || !s.note.trim()) warn(at, 'note is empty.');
      if (s.returned !== undefined && si !== c.steps.length - 1) {
        err(at, 'Only the last step may set "returned".');
      }

      const arrayIds = new Set<string>();
      for (const g of s.visual.grids ?? []) {
        const w = `${at}, grid "${g.id}"`;
        if (arrayIds.has(g.id)) err(w, 'Two visuals in one step share this id.');
        arrayIds.add(g.id);
        const inside = (r: number, c: number) => Number.isInteger(r) && Number.isInteger(c) && r >= 0 && r < g.rows.length && c >= 0 && c < (g.rows[r]?.length ?? 0);
        for (const x of [...(g.cells ?? []), ...(g.lifted ?? [])]) if (!inside(x.r, x.c)) err(w, `cell (${x.r}, ${x.c}) is outside the grid.`);
        for (const pt of g.pointers ?? []) if (!inside(pt.r, pt.c)) err(w, `pointer "${pt.name}" is at (${pt.r}, ${pt.c}), outside the grid.`);
      }
      for (const g of s.visual.graphs ?? []) {
        const w = `${at}, graph "${g.id}"`;
        if (arrayIds.has(g.id)) err(w, 'Two visuals in one step share this id.');
        arrayIds.add(g.id);
        const ids = new Set(g.nodes.map((nd) => String(nd.id)));
        if (ids.size !== g.nodes.length) err(w, 'node ids must be unique.');
        for (const e of g.edges) {
          if (!ids.has(String(e.from)) || !ids.has(String(e.to))) err(w, `edge ${e.from} - ${e.to} uses a node that is not in nodes.`);
        }
        for (const pt of g.pointers ?? []) {
          if (!ids.has(String(pt.node))) err(w, `pointer "${pt.name}" is on node ${pt.node}, which is not in nodes.`);
        }
      }
      for (const a of s.visual.arrays) {
        const w = `${at}, array "${a.id}"`;
        const n = a.values.length;
        if (arrayIds.has(a.id)) err(w, 'Two arrays in one step share this id.');
        arrayIds.add(a.id);
        if (a.ids) {
          if (a.ids.length !== n) err(w, `ids has ${a.ids.length} items but values has ${n}.`);
          if (new Set(a.ids.map(String)).size !== a.ids.length) err(w, 'ids must be unique.');
        }
        for (const pt of a.pointers ?? []) {
          if (!Number.isInteger(pt.index) || pt.index < -1 || pt.index > n) {
            err(w, `pointer "${pt.name}" has index ${pt.index}. Allowed: -1 to ${n}.`);
          }
        }
        for (const cell of a.cells ?? []) {
          if (cell.index < 0 || cell.index >= n) err(w, `cells has index ${cell.index}, outside 0 to ${n - 1}.`);
        }
        if (a.indexLabels && a.indexLabels.length !== n) {
          err(w, `indexLabels has ${a.indexLabels.length} items but values has ${n}.`);
        }
        for (const li of a.lifted ?? []) {
          if (li < 0 || li >= n) err(w, `lifted has index ${li}, outside 0 to ${n - 1}.`);
        }
        // If the array has the same name as an array variable, their values should match.
        const v = s.after && a.id in s.after ? s.after[a.id] : s.vars[a.id];
        if (Array.isArray(v) && !sameValue(v, a.values)) {
          warn(w, `visual values ${formatValue(a.values)} differ from vars.${a.id} = ${formatValue(v)}.`);
        }
      }

      const scene = s.visual.scene;
      if (scene?.kind === 'container') {
        const n = scene.heights.length;
        for (const pair of [scene.pair, scene.best]) {
          if (pair && !(pair[0] >= 0 && pair[0] < pair[1] && pair[1] < n)) {
            err(`${at}, container scene`, `The pair ${pair.join(', ')} is not two walls from 0 to ${n - 1}, left one first.`);
          }
        }
      }
      if (scene?.kind === 'histogram') {
        const w = `${at}, histogram scene`;
        const n = scene.heights.length;
        for (const r of [scene.rect, scene.best]) {
          if (!r) continue;
          if (!(r.from >= 0 && r.from <= r.to && r.to < n)) err(w, `The rectangle ${r.from} to ${r.to} is not inside 0 to ${n - 1}.`);
          else if (r.height > Math.min(...scene.heights.slice(r.from, r.to + 1))) err(w, `The rectangle ${r.from} to ${r.to} is taller than a bar in it.`);
        }
        if (scene.rect && scene.area !== undefined && scene.area !== scene.rect.height * (scene.rect.to - scene.rect.from + 1)) {
          err(w, `area is ${scene.area}, but the rectangle is ${scene.rect.height} × ${scene.rect.to - scene.rect.from + 1}.`);
        }
        if (scene.total && !scene.best) err(w, `No rectangle found with the best area, ${scene.total}.`);
        for (const pt of scene.pointers ?? []) {
          if (!Number.isInteger(pt.index) || pt.index < -1 || pt.index > n) {
            err(w, `pointer "${pt.name}" has index ${pt.index}. Allowed: -1 to ${n}.`);
          }
        }
      }
      if (scene?.kind === 'rain') {
        const w = `${at}, rain scene`;
        const n = scene.heights.length;
        if (scene.water.length !== n) err(w, `water has ${scene.water.length} items but heights has ${n}.`);
        if (scene.water.some((x) => !(x >= 0))) err(w, 'water must be 0 or more in every column.');
        for (const k of scene.filling ?? []) {
          if (k < 0 || k >= n) err(w, `filling has index ${k}, outside 0 to ${n - 1}.`);
        }
        for (const pt of scene.pointers ?? []) {
          if (!Number.isInteger(pt.index) || pt.index < -1 || pt.index > n) {
            err(w, `pointer "${pt.name}" has index ${pt.index}. Allowed: -1 to ${n}.`);
          }
        }
      }
    });

    const lastIndex = c.steps.length - 1;
    const final = c.steps[lastIndex];
    if (c.error) {
      err(where(), c.error);
    } else if (!sameValue(final.returned, c.expected)) {
      err(where(), `The code returned ${formatValue(final.returned)}, but expected is ${formatValue(c.expected)}.`);
    }

    const iterSteps = c.steps.filter((s) => s.iteration !== undefined);
    for (const col of p.iterationColumns) {
      if (iterSteps.length > 0 && !iterSteps.some((s) => evalExpr(col, s.vars).ok)) {
        warn(where(), `Iterations column "${col}" never has a value.`);
      }
    }
  });
}

export function validateAll(problems: Problem[]): { problem: string; issue: Issue }[] {
  const out: { problem: string; issue: Issue }[] = [];
  const seen = new Set<string>();
  for (const p of problems) {
    if (seen.has(p.id)) out.push({ problem: p.id, issue: { level: 'error', where: 'id', message: 'Duplicate problem id.' } });
    seen.add(p.id);
    for (const issue of validateProblem(p)) out.push({ problem: p.id, issue });
  }
  return out;
}

/**
 * Checks the interview questions of one problem (src/quiz/<id>.ts).
 * `problem` is the problem file with that id, if there is one yet.
 */
export function validateQuiz(id: string, questions: QuizQuestion[], problem: Problem | undefined): Issue[] {
  const issues: Issue[] = [];
  const err = (where: string, message: string) => issues.push({ level: 'error', where, message });
  const warn = (where: string, message: string) => issues.push({ level: 'warning', where, message });

  if (!ROADMAP.some((r) => r.id === id)) {
    err('id', `"${id}" is not a NeetCode 150 id. Use the id from src/problems/roadmap.ts.`);
  } else if (!problem) {
    warn('id', `"${id}" has no problem file yet, so the questions do not show in the app.`);
  }
  if (!Array.isArray(questions) || questions.length === 0) {
    warn('questions', 'The list is empty.');
    return issues;
  }

  const solutionNames = problem?.solutions.map((s) => s.name) ?? [];
  const levels = ['Easy', 'Medium', 'Hard'];
  let hardest = 0;
  questions.forEach((q, i) => {
    const at = `question ${i + 1}`;
    if (typeof q.question !== 'string' || !q.question.trim()) err(at, 'question is empty.');
    const level = levels.indexOf(q.difficulty);
    if (level < 0) err(at, `difficulty is "${q.difficulty}". Allowed: ${levels.join(', ')}.`);
    else if (level < hardest) warn(at, `${q.difficulty} comes after ${levels[hardest]}. Order the questions from easy to hard.`);
    hardest = Math.max(hardest, level);
    if (typeof q.explanation !== 'string' || !q.explanation.trim()) err(at, 'explanation is empty.');
    if (!Array.isArray(q.answers) || q.answers.length !== 4) {
      err(at, `Needs exactly 4 answers, has ${Array.isArray(q.answers) ? q.answers.length : 0}.`);
    } else {
      q.answers.forEach((a, ai) => {
        if (typeof a !== 'string' || !a.trim()) err(at, `answer ${ai + 1} is empty.`);
      });
      const seen = new Set(q.answers.map((a) => String(a).trim().toLowerCase()));
      if (seen.size !== q.answers.length) err(at, 'Two answers are the same.');
    }
    if (![0, 1, 2, 3].includes(q.correct)) err(at, `correct is ${q.correct}. Allowed: 0, 1, 2 or 3.`);
    if (q.solution !== undefined && problem && !solutionNames.includes(q.solution)) {
      err(at, `solution "${q.solution}" is not a solution of this problem. Use one of: ${solutionNames.map((n) => `"${n}"`).join(', ')}.`);
    }
  });
  return issues;
}

export function validateQuizzes(
  quizzes: Record<string, QuizQuestion[]>,
  problems: Problem[],
): { quiz: string; issue: Issue }[] {
  const out: { quiz: string; issue: Issue }[] = [];
  for (const [id, questions] of Object.entries(quizzes)) {
    const problem = problems.find((p) => p.id === id);
    for (const issue of validateQuiz(id, questions, problem)) out.push({ quiz: id, issue });
  }
  return out;
}
