import type { Step } from '../types/trace';
import { evalExpr as evalJs, type EvalResult } from './evaluate';

/** Pure step logic. No React here, so it is easy to test. */

export const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), hi);

/** Index of the next step (after `from`) that stops on a breakpoint line. Falls back to the last step. */
export function nextBreakpointStep(steps: Step[], from: number, breakpoints: ReadonlySet<number>): number {
  for (let i = from + 1; i < steps.length; i++) {
    if (breakpoints.has(steps[i].line)) return i;
  }
  return steps.length - 1;
}

/** Lines that already ran before step `upTo` (the current line has not run yet). */
export function executedLines(steps: Step[], upTo: number): Set<number> {
  const lines = new Set<number>();
  for (let i = 0; i < upTo && i < steps.length; i++) lines.add(steps[i].line);
  return lines;
}

export interface IterationRow {
  iteration: number;
  /** First step of this iteration. Clicking the row jumps here. */
  firstStep: number;
  /** Last reached step of this iteration. Values are read from it. */
  lastStep: number;
  values: EvalResult[];
}

/** One row per loop iteration reached so far (steps 0..upTo). */
export function iterationRows(steps: Step[], upTo: number, columns: string[], evalExpr = evalJs): IterationRow[] {
  const rows = new Map<number, IterationRow>();
  for (let i = 0; i <= upTo && i < steps.length; i++) {
    const it = steps[i].iteration;
    if (it === undefined) continue;
    const row = rows.get(it);
    if (row) row.lastStep = i;
    else rows.set(it, { iteration: it, firstStep: i, lastStep: i, values: [] });
  }
  return [...rows.values()].map((r) => ({
    ...r,
    values: columns.map((c) => evalExpr(c, steps[r.lastStep].vars)),
  }));
}
