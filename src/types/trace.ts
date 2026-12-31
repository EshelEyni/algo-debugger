/**
 * Data model for one problem.
 *
 * Every file in src/problems exports one Problem, made with defineProblem (src/engine/runner.ts).
 * A problem has one or more solutions. Each solution is real JavaScript code plus test inputs.
 *
 * The app runs each solution on each test case and records a Step before every line runs
 * (src/engine/tracer.ts). Nothing in a Step is written by hand: the line, the variables and
 * the return value all come from the real run. The debugger then moves through these
 * recorded steps, so it can jump to any step, forward or back.
 */

/**
 * A value shown in the debugger: any value a JS variable can hold, copied at one moment.
 * Arrays, objects, Sets and Maps are deep copies, so later changes don't affect older steps.
 */
export type Value =
  | number
  | string
  | boolean
  | null
  | undefined
  | Value[]
  | Set<Value>
  | Map<Value, Value>
  | { [key: string]: Value };

/** The languages a solution can be written in. */
export type Language = 'javascript' | 'python';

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
  /**
   * One or more ways to solve the problem, e.g. "Sorting" and "Hash set".
   * The first one opens by default. Each one has its own code and its own runs.
   */
  solutions: Solution[];
}

/** What a problem file writes for one solution. defineProblem runs it and makes a Solution. */
export interface SolutionSource {
  /** Short name shown on the solution tab, e.g. "Hash set". Unique within the problem. */
  name: string;
  /** A short explanation of the approach, in plain text (optional). */
  approach?: string;
  complexity?: { time: string; space: string };
  /**
   * The JavaScript source shown in the debugger. It must declare `function <functionName>(...)`.
   * For a design problem it can declare `class <functionName>` instead. Then each case has two arguments: the names of
   * the calls, like ["MinStack", "push", "getMin"], and a list of arguments for each call. The app makes the calls one
   * by one and steps through every method. The run returns a list with what each call returned.
   * Step.line refers to its lines (1-based). Helper functions may sit next to it. They run,
   * but only the main function is stepped through.
   */
  code: string;
  /** Name of the function under test, e.g. "hasDuplicate". */
  functionName: string;
  /** Expressions for the Watch panel, e.g. "nums[i]". Real JS, evaluated against Step.vars. */
  watch: string[];
  /** Expressions for the Iterations table columns. Real JS, evaluated against Step.vars. */
  iterationColumns: string[];
  /**
   * For in-place problems (the function returns nothing, like Reorder List): the parameter that holds the
   * answer. Its value after the call is checked against `expected` and shown as the result.
   */
  output?: string;
  /** Test inputs. `args` are passed to the function in order. The run's return value must equal `expected`. */
  cases: { name: string; args: Value[]; expected: Value }[];
  /** Draws the animation for one step from the real values. */
  visualize: (ctx: StepContext) => Visual;
  /** Optional: a better note for some steps. Return undefined to keep the automatic note. */
  note?: (ctx: StepContext) => string | undefined;
  /** The same solution in Python (optional). With it, the JavaScript / Python switch works for this problem. */
  python?: PythonSource;
}

/**
 * The Python version of a solution. It runs on the same test cases, in real Python (src/engine/python/).
 * The name, cases, approach and complexity come from the JavaScript solution, unless they are set here.
 *
 * In visualize() and note(), a dict is a Map, a set is a Set, None is null, and a list, tuple or deque is an array.
 */
export interface PythonSource {
  /** Real Python with a top-level `def <functionName>(...)`. ListNode and TreeNode are already defined. */
  code: string;
  functionName: string;
  /** Python expressions, e.g. "diff in index_of". */
  watch: string[];
  iterationColumns: string[];
  /**
   * For the animation: the JavaScript line that does the same work as each Python line.
   * lines[0] is for Python line 1. With it, the JavaScript visualize() draws the Python run too.
   * Use 0 for a line that is never stepped: an import, a blank line, a helper function.
   */
  lines?: number[];
  /** Python names that differ from the JavaScript names, e.g. { index_of: 'indexOf' }. Also for the animation. */
  vars?: Record<string, string>;
  /**
   * For values that Python stores in another form than JavaScript. Gets the variables of a step, with their
   * JavaScript names, and returns them as visualize() expects them. E.g. a max-heap that holds negative numbers:
   * (v) => ({ ...v, heap: (v.heap as number[]).map((x) => -x) }). Keep a variable missing when it is missing.
   * `before` holds the variables before the line ran. visualize() gets the ones after it.
   */
  convert?: (vars: Record<string, Value>, before: Record<string, Value>) => Record<string, Value>;
  /** Draws the Python run itself, with Python lines and names. Then `lines`, `vars` and `convert` are not needed. */
  visualize?: (ctx: StepContext) => Visual;
  /** Like SolutionSource.note. The JavaScript note() is not used, because it may quote JavaScript code. */
  note?: (ctx: StepContext) => string | undefined;
  approach?: string;
  complexity?: { time: string; space: string };
  /** The Python name of the in-place parameter, when it differs from SolutionSource.output. */
  output?: string;
}

/** One solution after it ran: the code plus a recorded run for each test case. */
export interface Solution extends Omit<SolutionSource, 'cases' | 'visualize' | 'note' | 'python'> {
  cases: TestCase[];
  /** The Python version, ready to run. It runs later, when Python is loaded (src/engine/python/solution.ts). */
  python?: SolutionSource;
}

/** For a solution that is a class: the call from the test case that is running. */
export interface MethodCall {
  /** The name in the list of calls. The class name stands for the constructor. */
  name: string;
  /** Its place in the list of calls. */
  index: number;
  /** What the calls returned so far. A call that returns nothing gives null. */
  results: Value[];
  /** Set on the call's last step: what it returned. */
  returned?: Value;
}

/** What visualize() and note() get for one step. */
export interface StepContext {
  /**
   * The variables in scope. In note(), these are the values before the line runs.
   * In visualize(), a line that does something (kind 'line') already shows its result, so these are the values after it ran.
   */
  vars: Record<string, Value>;
  /** The variables before this line runs, also in visualize(). E.g. the item that a pop takes out. */
  before: Record<string, Value>;
  /** Variables at the next step, after this line ran. Undefined on the last step. */
  next?: Record<string, Value>;
  line: number;
  kind: StepKind;
  /** For an if or loop check: whether the condition was true. */
  cond?: boolean;
  /** Iteration of the outer loop (1, 2, 3...), like Step.iteration. */
  iteration?: number;
  /** The innermost running loop: its line and the 0-based index of its current pass. */
  loop?: { line: number; index: number };
  /** For a solution that is a class: the running call. Missing on the first and last step. */
  method?: MethodCall;
  /** The test case's arguments, by parameter name, as they were before the call. For a class: `ops` and `args`. */
  input: Record<string, Value>;
  /** Set on the last step: the function's return value. */
  returned?: Value;
  /** True on the last step. */
  done: boolean;
}

/**
 * - call:  the function was just called (first step). In a class, also the first step of each method
 * - line:  a normal line is about to run
 * - test:  an if condition is about to be checked
 * - loop:  a loop condition is about to be checked (or a for...of takes its next value)
 * - end:   the function returned (last step). In a class, also the last step of each method
 */
export type StepKind = 'call' | 'line' | 'test' | 'loop' | 'end';

/**
 * A problem with one of its solutions picked. The debugger works on this shape,
 * so a panel can read `problem.title` and `problem.code` from one object.
 */
export type ProblemView = Problem & Solution & { solutionIndex: number; language: Language };

/**
 * Joins a problem with one of its solutions. An out-of-range index falls back to the first solution.
 * `python` is the Python run of that solution. Leave it out to show the JavaScript.
 */
export function viewOf(problem: Problem, solutionIndex: number, python?: Solution): ProblemView {
  const i = solutionIndex >= 0 && solutionIndex < problem.solutions.length ? solutionIndex : 0;
  return { ...problem, ...(python ?? problem.solutions[i]), solutionIndex: i, language: python ? 'python' : 'javascript' };
}

/** File name shown on the code tab, e.g. "Hash set" → "hash_set.js" (or "hash_set.py"). */
export function solutionFile(s: { name: string; language?: Language }): string {
  const base = s.name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  return `${base || 'solution'}.${s.language === 'python' ? 'py' : 'js'}`;
}

export interface TestCase {
  /** e.g. "Example 1" */
  name: string;
  /** Human-readable input, e.g. "nums = [1, 2, 3, 3]". */
  input: string;
  /** The values passed to the function. Step Into runs the code again with them. */
  args?: Value[];
  /** The expected return value. The run's return value must equal it. */
  expected: Value;
  /** Set when the run threw an error or did not finish. The steps then end where it stopped. */
  error?: string;
  steps: Step[];
}

export interface Step {
  /** The line the debugger is paused on. The line has NOT run yet (like Chrome). 1-based. */
  line: number;
  kind: StepKind;
  /** Every variable in scope right now, with its current value. */
  vars: Record<string, Value>;
  /** The variables this line gives a new value, with that value. The animation shows these. Missing when nothing changes. */
  after?: Record<string, Value>;
  /** Iteration of the outer loop (1, 2, 3...). Missing for steps outside a loop iteration. */
  iteration?: number;
  /** For an if or loop check: whether the condition was true. */
  cond?: boolean;
  /** One or two plain sentences that explain this step. */
  note: string;
  /** What the animation window shows at this step. */
  visual: Visual;
  /** Set only on the last step: the function's return value. */
  returned?: Value;
  /** Function frames, innermost first. Defaults to [functionName]. */
  callStack?: string[];
  /** The helper calls this line made, in order. Step Into enters them. See src/engine/calls.ts. */
  calls?: FunctionCall[];
}

/** One run of a helper function, from the call to the return. */
export interface FunctionCall {
  name: string;
  steps: Step[];
  returned: Value;
}

export type Tone = 'info' | 'success' | 'warning' | 'danger';

/**
 * On a line that does something, a message explains the action ("3 + 4 = 7"), so it reads the values from before the line.
 * With `now`, it is about the drawing, which already shows the result ("For now the list loops back").
 */
export interface Message {
  text: string;
  tone: Tone;
  now?: boolean;
}

export interface Visual {
  arrays: ArrayVisual[];
  /** A short status pill above the arrays, e.g. "Duplicate found: 3". */
  message?: Message;
  /**
   * Optional extra animation for this problem, e.g. rain filling an elevation map.
   * The animation window then shows header tabs to switch between the arrays and this view. Most problems leave it out.
   */
  scene?: Scene;
  /** Graphs (nodes and edges), drawn above the arrays. */
  graphs?: GraphVisual[];
  /** 2D grids, drawn above the arrays (and below the graphs). */
  grids?: GridVisual[];
}

/** A 2D grid of cells with row and column numbers, e.g. the map in Number of Islands. */
export interface GridVisual {
  id: string;
  label: string;
  /** The cell values, row by row. Strings are shown without quotes. */
  rows: Value[][];
  /** Cell colors. Cells not listed use the default color. */
  cells?: { r: number; c: number; state: CellState }[];
  /** Cells that are bigger, e.g. the cell being explored now. */
  lifted?: { r: number; c: number }[];
  /** Named tags on cells, like an array's pointers. */
  pointers?: { name: string; r: number; c: number; color?: PointerColor }[];
  /**
   * Draw it as a Sudoku board: cells touch, and thick lines go around every box × box block. E.g. 3 for Sudoku.
   * The board grows with the window, and everything else in the step goes beside it.
   * Here, `dim` and `done` only fade the digit, not the cell. Pointers and `lifted` are not drawn.
   */
  box?: number;
  /** For a grid with `box`: cells with a light background, e.g. the row, column and box of the current cell. */
  shaded?: { r: number; c: number }[];
  /** Text at the left of each row instead of its number, e.g. "rows[2]". */
  rowLabels?: string[];
  /** Text above each column instead of its number. */
  colLabels?: string[];
  /**
   * Draw it as one big matrix: large cells that touch. The pointers are tags inside their cells.
   * The three options after this one only work together with it.
   */
  matrix?: boolean;
  /** A small text in the corner of each cell, e.g. its flat index. Same shape as `rows`. */
  notes?: string[][];
  /** An arrow at the left of a row, e.g. the variable `row`. */
  rowPointer?: { name: string; index: number; color?: PointerColor };
  /** An arrow above a column, e.g. the variable `col`. */
  colPointer?: { name: string; index: number; color?: PointerColor };
  /** Use small cells, e.g. for a grid that only supports the main one. */
  compact?: boolean;
}

/**
 * A graph: nodes on a circle, edges as lines (arrows when directed).
 * Node and edge states use the same colors as array cells.
 */
export interface GraphVisual {
  /** Stable id for this graph. */
  id: string;
  label: string;
  /**
   * The nodes, in circle order. Give every node x (column) and y (row) to place them on a grid instead,
   * like a tree (see src/problems/trees.ts).
   */
  nodes: { id: string | number; label: string; state?: CellState; note?: string; x?: number; y?: number }[];
  /** Edges between node ids. An undirected edge is listed once. */
  /** label: small text on the edge, e.g. its weight. */
  edges: { from: string | number; to: string | number; state?: CellState; label?: string }[];
  /** Draw arrows from `from` to `to`. */
  directed?: boolean;
  /** Named tags on nodes, like an array's pointers. */
  pointers?: { name: string; node: string | number; color?: PointerColor }[];
}

/** An extra animation. Add a new kind here, and a view for it in src/animation/scenes/. */
export type Scene = RainScene | ContainerScene | HistogramScene;

/**
 * Rain falling on bars, with water filling the gaps (Trapping Rain Water).
 * Like the arrays, it only draws what the code has done so far.
 */
export interface RainScene {
  kind: 'rain';
  /** The bar heights. */
  heights: number[];
  /** The water drawn above each bar, parallel to `heights`. 0 means no water (yet). */
  water: number[];
  /** Columns whose water is being added at this step. They are drawn brighter. */
  filling?: number[];
  /** Arrows under columns, like an array's pointers. */
  pointers?: { name: string; index: number; color?: PointerColor }[];
  /** Dashed lines that show a wall height over some columns, e.g. leftMax over columns 0 to l. */
  levels?: { name: string; value: number; from: number; to: number; color?: PointerColor }[];
  /**
   * Arrays drawn as rows under the bars, one cell per column, e.g. leftMax and rightMax.
   * Leave `values` out until the code has made the array: its cells are then empty.
   */
  rows?: {
    name: string;
    values?: number[];
    /** Columns whose value the code has worked out. The others are faded. */
    ready: number[];
    /** Columns this step works on. */
    active?: number[];
    color?: PointerColor;
  }[];
  /** The water added so far, shown as "Water trapped: N". */
  total?: number;
}

/**
 * Walls with water between two of them (Container With Most Water).
 * Like the arrays, it only draws what the code has done so far.
 */
export interface ContainerScene {
  kind: 'container';
  /** The wall heights. */
  heights: number[];
  /** The two walls the code looks at now, left one first. The water between them is drawn. */
  pair?: [number, number];
  /** The area of `pair`, written in the water. Leave it out until the code has reached it. */
  area?: number;
  /** The best pair so far. It gets a dashed green frame. */
  best?: [number, number];
  /** The best area so far, shown as "Best so far: N". */
  total?: number;
  /** The code returned: the best container is drawn filled. */
  finished?: boolean;
  /** Walls the code will not use again. */
  faded?: number[];
  /** Arrows under walls, like an array's pointers. */
  pointers?: { name: string; index: number; color?: PointerColor }[];
}

/** A rectangle over the bars `from` to `to`. */
export interface HistogramRect {
  from: number;
  to: number;
  height: number;
}

/**
 * Bars that touch, and the rectangles the code tries over them (Largest Rectangle in Histogram).
 * Like the arrays, it only draws what the code has done so far.
 */
export interface HistogramScene {
  kind: 'histogram';
  /** The bar heights. */
  heights: number[];
  /** The rectangle the code looks at now. */
  rect?: HistogramRect;
  /** The area of `rect`, written in it. Leave it out until the code has reached it. */
  area?: number;
  /** The best rectangle so far. It gets a dashed green frame. */
  best?: HistogramRect;
  /** The best area so far, shown as "Best so far: N". */
  total?: number;
  /** The code returned: the best rectangle is drawn filled. */
  finished?: boolean;
  /** Indexes on the stack. Each one is drawn under its bar, and the bar is yellow. */
  stack?: number[];
  /** The bar that was just popped. */
  popped?: number;
  /** Arrows under bars, like an array's pointers. */
  pointers?: { name: string; index: number; color?: PointerColor }[];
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
  /**
   * Set by the runner when no pointer points at this array in the whole run. Then the animation keeps no empty row for them.
   * It is the same on every step, so the drawing does not jump.
   */
  noPointers?: boolean;
  /**
   * Text under each cell instead of its index, parallel to `values`.
   * E.g. the letters "a" to "z" under a count array, where count[0] counts 'a'.
   */
  indexLabels?: string[];
  /**
   * For an array that holds indexes of another array: the value each index points to, in small boxes under the cells.
   * `label` is at the left of the row, e.g. "in nums". `values` is parallel to the array's own values.
   */
  below?: { label: string; values: Value[] };
  /**
   * Use small cells. Arrays with 13 or more cells are always small.
   * Set it for short arrays that come in groups.
   */
  compact?: boolean;
  /**
   * Put it side by side with the inline arrays next to it in the list, instead of on its own line.
   * Use it for several short arrays of the same kind, like the groups in Group Anagrams.
   */
  inline?: boolean;
  /** Draw it as a set: curly braces around the cells, "(set)" after the label, and no index numbers. */
  set?: boolean;
  /** One plain value and not an array: a single box without an index. With no values, the box is empty (value() in draw.ts). */
  single?: boolean;
  /**
   * Draw it as a linked list: an arrow from each cell to the next, and "null" after the last one.
   * Use `ids` from objectId(node), so a node keeps its id when the list is rewired.
   */
  linked?: boolean;
  /** For a linked list with a cycle: the index the last node points back to. Drawn as "↺ index" instead of "null". */
  cycleTo?: number;
}
