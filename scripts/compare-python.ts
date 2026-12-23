/**
 * npm run compare -- <problem-id> [<problem-id> ...]
 * Runs the Python version of each solution next to the JavaScript one, on the same cases, and prints:
 * - errors and warnings, like `npm run check`
 * - where the two runs take different lines (through python.lines)
 * - where the animation draws something else on the same step
 * A difference is not always a mistake, e.g. defaultdict needs no "is the key there?" check. But each one needs a reason.
 * -0 and 0 count as the same. Two usual differences are only counted: the loop variable at a loop's exit, and cells in
 * another order (sets). The order count also covers lists, so look into it when the solution has no set.
 */
import { problems } from '../src/problems';
import { formatPython } from '../src/engine/python/format';
import { startPythonInNode } from '../src/engine/python/node';
import { runPythonSolution, versions, withPythonNames } from '../src/engine/python/solution';
import { validatePythonSolution } from '../src/engine/validate';
import type { Step, Visual } from '../src/types/trace';

const MAX_DIFFS = 12;
const ids = process.argv.slice(2);
const chosen = problems.filter((p) => (ids.length ? ids.includes(p.id) : p.solutions.some((s) => s.python)));
for (const id of ids) if (!problems.some((p) => p.id === id)) console.log(`✗ no problem "${id}"`);
const python = await startPythonInNode();

/** What a drawing shows, without the ids of live objects, which are never the same in two runs. */
function parts(v: Visual): Record<string, string> {
  const out: Record<string, string> = { message: v.message?.text ?? '' };
  const sorted = <T>(list: T[] | undefined) => (list ?? []).map((x) => formatPython(x as never)).sort().join(' ');
  for (const a of v.arrays) {
    out[`${a.id} values`] = formatPython(a.values.map((x) => (x === 0 ? 0 : x)));
    out[`${a.id} cells`] = sorted(a.cells?.map((c) => [c.index, c.state]));
    out[`${a.id} pointers`] = sorted(a.pointers?.map((p) => [p.name, p.index]));
    out[`${a.id} labels`] = (a.indexLabels ?? []).join(' | ');
  }
  for (const g of v.graphs ?? []) {
    const label = new Map(g.nodes.map((n) => [String(n.id), n.label]));
    out[`${g.id} nodes`] = sorted(g.nodes.map((n) => [n.label, n.state ?? '', n.note ?? '']));
    out[`${g.id} edges`] = sorted(g.edges.map((e) => [label.get(String(e.from)) ?? '', label.get(String(e.to)) ?? '', e.state ?? '', e.label ?? '']));
    out[`${g.id} pointers`] = sorted(g.pointers?.map((p) => [p.name, label.get(String(p.node)) ?? '']));
  }
  for (const g of v.grids ?? []) {
    out[`${g.id} rows`] = formatPython(g.rows);
    out[`${g.id} cells`] = sorted(g.cells?.map((c) => [c.r, c.c, c.state]));
    out[`${g.id} pointers`] = sorted(g.pointers?.map((p) => [p.name, p.r, p.c]));
  }
  return out;
}

const cut = (s: string | undefined) => (s === undefined ? '(not drawn)' : s.length > 110 ? `${s.slice(0, 107)}…` : s || '(nothing)');

let failed = false;
for (const p of chosen) {
  for (const s of p.solutions) {
    if (!s.python) {
      console.log(`✗ ${p.id} / ${s.name}: no Python version`);
      failed = true;
      continue;
    }
    const start = performance.now();
    const run = runPythonSolution(python, s.python);
    const ms = Math.round(performance.now() - start);
    const issues = validatePythonSolution(run);
    const version = versions.get(s.python);
    const map = version?.lines;
    const at = (line: number, x: Step) => `${line}:${x.kind}${x.cond === undefined ? '' : `:${x.cond}`}`;
    /** One entry per kind of difference, with how often it happens. The first one is the example. */
    const diffs = new Map<string, { text: string; count: number }>();
    const add = (kind: string, text: string) => {
      const d = diffs.get(kind);
      if (d) d.count++;
      else diffs.set(kind, { text, count: 1 });
    };
    let samePath = true;
    let atExit = 0;
    let otherOrder = 0;
    if (map) {
      run.cases.forEach((c, ci) => {
        const js = s.cases[ci].steps;
        const a = js.map((x) => at(x.kind === 'end' ? 0 : x.line, x));
        const b = c.steps.map((x) => at(x.kind === 'end' ? 0 : map[x.line - 1], x));
        const matches = (i: number, k: number) => i < a.length && k < b.length && [0, 1, 2].every((n) => a[i + n] === b[k + n]);
        let i = 0;
        let k = 0;
        while (i < a.length || k < b.length) {
          if (a[i] !== b[k]) {
            // The runs split. Find the nearest place where they take the same three steps again.
            samePath = false;
            let skip: [number, number] | undefined;
            for (let sum = 1; sum <= 60 && !skip; sum++) {
              for (let x = 0; x <= sum && !skip; x++) if (matches(i + x, k + sum - x)) skip = [x, sum - x];
            }
            const [x, y] = skip ?? [a.length - i, b.length - k];
            const show = (list: string[]) => (list.length > 6 ? `${list.slice(0, 6).join(' ')} …` : list.join(' ') || '(nothing)');
            const left = show(a.slice(i, i + x));
            const right = show(b.slice(k, k + y));
            const where = `case ${ci + 1}, step ${k + 1}, PATH${skip ? '' : ' (never the same again)'}`;
            add(`path ${left} | ${right}`, `${where}: only js ${left} | only py ${right} (Python line ${c.steps[k]?.line})`);
            i += x;
            k += y;
            continue;
          }
          const step = c.steps[k];
          const x = parts(withPythonNames(js[i].visual, version?.vars));
          const y = parts(step.visual);
          if (step.kind === 'end') x.message = y.message = '';
          for (const key of new Set([...Object.keys(x), ...Object.keys(y)])) {
            if (x[key] === y[key]) continue;
            // After the last pass, JavaScript's i is one past the end. Python's i keeps its last value.
            if (step.kind === 'loop' && !step.cond) atExit++;
            else if (key.endsWith(' values') && [...(x[key] ?? '')].sort().join('') === [...(y[key] ?? '')].sort().join('')) otherOrder++;
            else add(`${step.line} ${step.kind} ${key}`, `case ${ci + 1}, step ${k + 1} (Python line ${step.line}, ${step.kind}), ${key}: js ${cut(x[key])} | py ${cut(y[key])}`);
          }
          i++;
          k++;
        }
      });
    }
    const errors = issues.filter((i) => i.level === 'error').length;
    if (errors) failed = true;
    const path = map ? (samePath ? 'same path' : 'other path') : 'own visualize()';
    console.log(`${errors ? '✗' : '✓'} ${p.id} / ${s.name}: ${path}, ${diffs.size} kind(s) of difference${atExit ? `, ${atExit} at a loop exit` : ''}${otherOrder ? `, ${otherOrder} in another order` : ''}, ${ms} ms${ms > 1500 ? ' (slow)' : ''}`);
    for (const i of issues.slice(0, MAX_DIFFS)) console.log(`    ${i.level.toUpperCase()} ${i.where}: ${i.message}`);
    for (const d of [...diffs.values()].slice(0, MAX_DIFFS)) console.log(`    ${d.text}${d.count > 1 ? ` (${d.count} times)` : ''}`);
    if (diffs.size > MAX_DIFFS) console.log(`    … ${diffs.size - MAX_DIFFS} more kinds`);
  }
}
process.exit(failed ? 1 : 0);
