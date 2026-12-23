import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { graph, visual } from './draw';
import { callsArray, outArray } from './design';

/*
 * Detect Squares (NeetCode 150 · Math & Geometry)
 * The problem is a class: add(point) stores a point (duplicates count), and count(q) returns how many ways
 * to pick 3 stored points that make an axis-aligned square with q.
 * The app steps one function, so each solution runs a list of calls, like the problem's examples (see LRU Cache).
 *
 * Both solutions pick the corner diagonal to q: it fixes the square, and the other two corners must be stored too.
 * - Point list: scan the list for diagonal points, and scan it again for the other two corners (O(n²) per count)
 * - Count map:  count each point once; look the other two corners up in the map (O(n) per count)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  {
    name: 'Example 1',
    args: [
      ['DetectSquares', 'add', 'add', 'add', 'count', 'count', 'add', 'count'],
      [[], [[3, 10]], [[11, 2]], [[3, 2]], [[11, 10]], [[14, 8]], [[11, 2]], [[11, 10]]],
    ],
    expected: [null, null, null, null, 1, 0, null, 2],
  },
];

/** Every stored point and the query, at their real positions, with the square being checked. */
function plane(ctx: StepContext, stored: [number, number][], diag: [number, number] | undefined) {
  const v = ctx.vars;
  const key = (x: number, y: number) => `${x},${y}`;
  const query = v.qx !== undefined ? ([v.qx, v.qy] as [number, number]) : undefined;
  const all = [...stored, ...(query ? [query] : [])];
  const unique = [...new Map(all.map((p) => [key(p[0], p[1]), p])).values()];
  const corners = diag && query ? [key(diag[0], query[1]), key(query[0], diag[1])] : [];
  const edges: [Value, Value][] =
    diag && query
      ? [
          [key(query[0], query[1]), key(diag[0], query[1])],
          [key(diag[0], query[1]), key(diag[0], diag[1])],
          [key(diag[0], diag[1]), key(query[0], diag[1])],
          [key(query[0], diag[1]), key(query[0], query[1])],
        ]
      : [];
  const ids = unique.map((p) => key(p[0], p[1]));
  for (const c of corners) if (!ids.includes(c)) ids.push(c);
  const g = graph('plane', 'points (note: how many are stored)', ids, edges.filter(([a, b]) => ids.includes(a as string) && ids.includes(b as string)));
  const xs = ids.map((s) => Number(s.split(',')[0]));
  const ys = ids.map((s) => Number(s.split(',')[1]));
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1);
  const scale = 5 / span;
  g.g.nodes.forEach((nd, k) => {
    nd.x = (xs[k] - Math.min(...xs)) * scale;
    nd.y = ((Math.max(...ys) - ys[k]) * scale * 56) / 92;
    const n = stored.filter((p) => key(p[0], p[1]) === nd.id).length;
    nd.note = n ? `×${n}` : '';
    if (!n) nd.state = 'dim';
  });
  if (query) g.paint(key(query[0], query[1]), 'active').point('q', key(query[0], query[1]), 'orange');
  if (diag) {
    g.paint(key(diag[0], diag[1]), 'compare').point('diagonal', key(diag[0], diag[1]), 'blue');
    for (const e of g.g.edges) e.state = 'compare';
  }
  return g.g;
}

// ════════════════════════════ Solution 1: Point list ════════════════════════════
const LIST_CODE = `function runDetectSquares(ops, args) {
    let points = [];
    const out = [];
    for (let i = 0; i < ops.length; i++) {
        if (ops[i] === 'DetectSquares') {
            points = [];
            out.push(null);
        } else if (ops[i] === 'add') {
            points.push(args[i][0]);
            out.push(null);
        } else {
            const [qx, qy] = args[i][0];
            let total = 0;
            for (const [x, y] of points) {
                if (Math.abs(x - qx) !== Math.abs(y - qy) || x === qx) {
                    continue;
                }
                let a = 0;
                let b = 0;
                for (const [px, py] of points) {
                    if (px === x && py === qy) {
                        a++;
                    }
                    if (px === qx && py === y) {
                        b++;
                    }
                }
                total += a * b;
            }
            out.push(total);
        }
    }
    return out;
}`;

const pointList: SolutionSource = {
  name: 'Point list',
  approach:
    'Store the points in a list, duplicates included. For count(q), try each stored point as the corner diagonal to q. ' +
    'It must be as far from q in x as in y, and not on the same column. The square\'s other corners are (x, qy) and (qx, y): ' +
    'scan the list to count each. Every pick of the three corners is a different square, so add a · b.',
  complexity: { time: 'O(n²) per count', space: 'O(n)' },
  functionName: 'runDetectSquares',
  code: LIST_CODE,
  python: {
    functionName: 'run_detect_squares',
    approach:
      'Store the points in a list, duplicates included. For count(q), try each stored point as the corner diagonal to q. ' +
      'It must be as far from q in x as in y, and not on the same column. The other corners of the square are (x, qy) and (qx, y). ' +
      'points.count(...) scans the list and counts each. Every pick of the three corners is a different square, so add a · b.',
    code: `def run_detect_squares(
    ops: list[str], args: list[list[list[int]]]
) -> list[int | None]:
    points = []
    out = []
    for i, op in enumerate(ops):
        if op == "DetectSquares":
            points = []
            out.append(None)
        elif op == "add":
            points.append(tuple(args[i][0]))
            out.append(None)
        else:
            qx, qy = args[i][0]
            total = 0
            for x, y in points:
                if abs(x - qx) != abs(y - qy) or x == qx:
                    continue
                a = points.count((x, qy))
                b = points.count((qx, y))
                total += a * b
            out.append(total)
    return out`,
    lines: [1, 0, 0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 28, 30, 33],
    watch: ['x', 'y', 'a', 'b', 'total'],
    iterationColumns: ['op', 'points', 'out'],
  },
  watch: ['x', 'y', 'a', 'b', 'total'],
  iterationColumns: ['ops[i]', 'points', 'out'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const points = (v.points as [number, number][] | undefined) ?? [];
    const diag = v.x !== undefined ? ([v.x, v.y] as [number, number]) : undefined;
    const testing = ctx.line === lineOf(LIST_CODE, 'if (Math.abs(x - qx)') && ctx.kind === 'test';
    let message: Visual['message'];
    if (testing) message = ctx.cond ? { text: `(${v.x}, ${v.y}) cannot be the diagonal corner`, tone: 'info' } : { text: `(${v.x}, ${v.y}) is diagonal to q: count the other two corners`, tone: 'info' };
    if (ctx.line === lineOf(LIST_CODE, 'total += a * b')) message = { text: `${v.a} · ${v.b} = ${(v.a as number) * (v.b as number)} square(s) with this diagonal`, tone: 'success' };
    return visual(ctx, [callsArray(v), plane(ctx, points, testing && ctx.cond ? undefined : diag), outArray(v)], message);
  },
};

// ════════════════════════════ Solution 2: Count map ════════════════════════════
const MAP_CODE = `function runDetectSquares(ops, args) {
    let count = new Map();
    const out = [];
    for (let i = 0; i < ops.length; i++) {
        if (ops[i] === 'DetectSquares') {
            count = new Map();
            out.push(null);
        } else if (ops[i] === 'add') {
            const key = args[i][0].join(',');
            count.set(key, (count.get(key) ?? 0) + 1);
            out.push(null);
        } else {
            const [qx, qy] = args[i][0];
            let total = 0;
            for (const [key, c] of count) {
                const [x, y] = key.split(',').map(Number);
                if (Math.abs(x - qx) !== Math.abs(y - qy) || x === qx) {
                    continue;
                }
                total += c * (count.get(x + ',' + qy) ?? 0) * (count.get(qx + ',' + y) ?? 0);
            }
            out.push(total);
        }
    }
    return out;
}`;

const countMap: SolutionSource = {
  name: 'Count map',
  approach:
    'Count each point: "x,y" → how many times it was added. For count(q), go through the distinct points as the diagonal corner. ' +
    'If it fits, the other corners are (x, qy) and (qx, y): look up their counts. The number of squares is the product of the three counts.',
  complexity: { time: 'O(n) per count', space: 'O(n)' },
  functionName: 'runDetectSquares',
  code: MAP_CODE,
  python: {
    functionName: 'run_detect_squares',
    approach:
      'Count each point: (x, y) → how many times it was added. A tuple can be a dict key. For count(q), go through the distinct points as the ' +
      'diagonal corner. If it fits, the other corners are (x, qy) and (qx, y): look up their counts. The number of squares is the product of the ' +
      'three counts. A Counter gives 0 for a missing point and does not add it. A defaultdict would add it, and a dict must not grow during a loop over it.',
    code: `from collections import Counter


def run_detect_squares(
    ops: list[str], args: list[list[list[int]]]
) -> list[int | None]:
    count = Counter()
    out = []
    for i, op in enumerate(ops):
        if op == "DetectSquares":
            count = Counter()
            out.append(None)
        elif op == "add":
            count[tuple(args[i][0])] += 1
            out.append(None)
        else:
            qx, qy = args[i][0]
            total = 0
            for (x, y), c in count.items():
                if abs(x - qx) != abs(y - qy) or x == qx:
                    continue
                total += c * count[(x, qy)] * count[(qx, y)]
            out.append(total)
    return out`,
    lines: [0, 0, 0, 1, 0, 0, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 20, 22, 25],
    // Python's keys are (x, y) tuples. The drawing reads "x,y".
    convert: (v) => (v.count instanceof Map ? { ...v, count: new Map([...v.count].map(([p, n]) => [(p as number[]).join(','), n])) } : v),
    watch: ['(x, y)', 'c', 'total'],
    iterationColumns: ['op', 'count', 'out'],
  },
  watch: ['key', 'c', 'total'],
  iterationColumns: ['ops[i]', 'count', 'out'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const count = (v.count as Map<string, number> | undefined) ?? new Map<string, number>();
    const stored: [number, number][] = [];
    count.forEach((n, k) => {
      const [x, y] = k.split(',').map(Number);
      for (let t = 0; t < n; t++) stored.push([x, y]);
    });
    const diag = v.x !== undefined ? ([v.x, v.y] as [number, number]) : undefined;
    const testing = ctx.line === lineOf(MAP_CODE, 'if (Math.abs(x - qx)') && ctx.kind === 'test';
    let message: Visual['message'];
    if (testing) message = ctx.cond ? { text: `(${v.x}, ${v.y}) cannot be the diagonal corner`, tone: 'info' } : { text: `(${v.x}, ${v.y}) is diagonal to q: look up the other two corners`, tone: 'info' };
    if (ctx.line === lineOf(MAP_CODE, 'total += c *')) {
      const a = count.get(`${v.x},${v.qy}`) ?? 0;
      const b = count.get(`${v.qx},${v.y}`) ?? 0;
      message = { text: `${v.c} · ${a} · ${b} = ${(v.c as number) * a * b} square(s) with this diagonal`, tone: 'success' };
    }
    return visual(ctx, [callsArray(v), plane(ctx, stored, testing && ctx.cond ? undefined : diag), outArray(v)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const detectSquares = defineProblem({
  id: 'detect-squares',
  title: 'Detect Squares',
  difficulty: 'Medium',
  category: 'Math & Geometry',
  url: 'https://neetcode.io/problems/count-squares',
  description:
    'Design a structure for points on a plane. add(point) stores a point; the same point may be added more than once. ' +
    'count(point) returns how many ways to choose three stored points that, with the query point, form a square with positive area ' +
    'and sides parallel to the axes.',
  solutions: [pointList, countMap],
});
