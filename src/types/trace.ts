/**
 * Data model for one problem.
 *
 * Every file in src/problems exports one object of type Problem.
 * The app runs no code. Each Step is a full snapshot of the program at one
 * moment, so the debugger can jump to any step, forward or back.
 */

/** A value shown in the debugger. Use arrays for C arrays and null for NULL. */
export type Value = number | string | boolean | null | Value[] | { [key: string]: Value };

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface Problem {
  /** URL-safe unique id: lowercase words joined by dashes, e.g. "contains-duplicate". */
  id: string;
  title: string;
  difficulty: Difficulty;
  /** NeetCode topic, e.g. "Arrays & Hashing". Used to group the problem list. */
  category: string;
  /** Short problem statement in plain text. */
  description: string;
  /** Link to the problem page (optional). */
  url?: string;
  /** A short explanation of the approach, in plain text (optional). */
  approach?: string;
  complexity?: { time: string; space: string };
  /** The C source shown in the debugger. Step.line refers to its lines (1-based). */
  code: string;
  /** Name of the function under test, e.g. "hasDuplicate". */
  functionName: string;
  /** Expressions for the Watch panel, e.g. "nums[i]". Evaluated against Step.vars. */
  watch: string[];
  /** Expressions for the Iterations table columns. Evaluated against Step.vars. */
  iterationColumns: string[];
  cases: TestCase[];
}

export interface TestCase {
  /** e.g. "Example 1" */
  name: string;
  /** Human-readable input, e.g. "nums = [1, 2, 3, 3]". */
  input: string;
  /** The expected return value. It must equal the last step's `returned`. */
  expected: Value;
  steps: Step[];
}

export interface Step {
  /** The line the debugger is paused on. The line has NOT run yet (like Chrome). 1-based. */
  line: number;
  /** Every variable in scope right now, with its current value. */
  vars: Record<string, Value>;
  /** Loop iteration number (1, 2, 3...). Leave it out for steps outside a loop iteration. */
  iteration?: number;
  /** One or two plain sentences that explain this step. */
  note: string;
  /** What the animation window shows at this step. */
  visual: Visual;
  /** Set only on the last step: the function's return value. */
  returned?: Value;
  /** Function frames, innermost first. Defaults to [functionName]. */
  callStack?: string[];
}

export type Tone = 'info' | 'success' | 'warning' | 'danger';

export interface Visual {
  arrays: ArrayVisual[];
  /** A short status pill above the arrays, e.g. "Duplicate found: 3". */
  message?: { text: string; tone: Tone };
}

/**
 * Cell colors in the animation:
 * - active:   highlighted (blue border)
 * - compare:  being compared right now (yellow)
 * - match:    the answer / a found match (green)
 * - mismatch: a failed check (red)
 * - done:     already handled (faded)
 * - dim:      not relevant (very faded)
 */
export type CellState = 'active' | 'compare' | 'match' | 'mismatch' | 'done' | 'dim';

export type PointerColor = 'blue' | 'purple' | 'orange' | 'green' | 'pink';

export interface ArrayVisual {
  /** Stable id for this array. Use the variable name, e.g. "nums". */
  id: string;
  /** Label shown next to the array. */
  label: string;
  values: Value[];
  /**
   * Stable identity for each cell, parallel to `values`.
   * When cells move (e.g. after sorting), give each cell the same id it had
   * before, and the animation slides it to its new place.
   * Leave it out if cells never move.
   */
  ids?: (string | number)[];
  /** Named arrows under cells. `index` may be -1 or values.length (just outside the array). */
  pointers?: { name: string; index: number; color?: PointerColor }[];
  /** Cell colors. Cells not listed use the default color. */
  cells?: { index: number; state: CellState }[];
  /** Indexes of cells that rise up, e.g. the ones being compared. */
  lifted?: number[];
}
