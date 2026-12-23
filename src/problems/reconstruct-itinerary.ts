import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, graph, mark, visual } from './draw';

/*
 * Reconstruct Itinerary (NeetCode 150 · Advanced Graphs)
 * Use every ticket exactly once, starting from "JFK". If several routes work, return the one that is smallest in
 * alphabetical order. That is a path that uses every edge once (an Eulerian path), taking the smallest airport first.
 *
 * Two solutions:
 * - Backtracking: always take the smallest unused ticket; at a dead end, undo the last ticket and try the next one
 * - Hierholzer:   walk smallest-first until stuck; a stuck airport is final, so it goes to the end of the route
 *
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[['BUF', 'HOU'], ['HOU', 'SEA'], ['JFK', 'BUF']]], expected: ['JFK', 'BUF', 'HOU', 'SEA'] },
  { name: 'Example 2', args: [[['HOU', 'JFK'], ['SEA', 'JFK'], ['JFK', 'SEA'], ['JFK', 'HOU']]], expected: ['JFK', 'HOU', 'JFK', 'SEA', 'JFK'] },
  { name: 'The smallest first is a dead end', args: [[['JFK', 'KUL'], ['JFK', 'NRT'], ['NRT', 'JFK']]], expected: ['JFK', 'NRT', 'JFK', 'KUL'] },
];

/** The airports and tickets. `usedEdge` says which tickets are used (faded). */
function airports(ctx: StepContext, usedEdge: (k: number) => boolean) {
  const tickets = ctx.vars.tickets as string[][];
  const names = [...new Set(tickets.flat())].sort();
  const g = graph('airports', 'tickets (faded: used)', names, tickets.map(([a, b]) => [a, b] as [Value, Value]), true);
  tickets.forEach((_, k) => usedEdge(k) && (g.g.edges[k].state = 'done'));
  return g;
}

// ════════════════════════════ Solution 1: Backtracking ════════════════════════════
const backtracking: SolutionSource = {
  name: 'Backtracking',
  approach:
    'Sort the tickets by destination. route starts as ["JFK"]. From the last airport, take the first unused ticket that leaves from it, ' +
    'mark it used and fly. stack[j] remembers, for the j-th stop, which ticket to try next. If no ticket leaves from the last airport ' +
    'before all are used, that is a dead end: remove the stop, unmark the ticket that led there, and try the next ticket instead.',
  complexity: { time: 'Exponential in E in the worst case', space: 'O(E)' },
  functionName: 'findItinerary',
  code: `function findItinerary(tickets) {
    const sorted = [...tickets].sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0));
    const used = new Array(sorted.length).fill(false);
    const route = ['JFK'];
    const stack = [0];
    while (route.length < sorted.length + 1) {
        const from = route[route.length - 1];
        let i = stack[stack.length - 1];
        while (i < sorted.length && (used[i] || sorted[i][0] !== from)) {
            i++;
        }
        if (i < sorted.length) {
            stack[stack.length - 1] = i + 1;
            used[i] = true;
            route.push(sorted[i][1]);
            stack.push(0);
        } else {
            stack.pop();
            route.pop();
            used[stack[stack.length - 1] - 1] = false;
        }
    }
    return route;
}`,
  python: {
    functionName: 'find_itinerary',
    code: `def find_itinerary(tickets: list[list[str]]) -> list[str]:
    ordered = sorted(tickets, key=lambda ticket: ticket[1])
    used = [False] * len(ordered)
    route = ["JFK"]
    stack = [0]
    while len(route) < len(ordered) + 1:
        airport = route[-1]
        i = stack[-1]
        while i < len(ordered) and (used[i] or ordered[i][0] != airport):
            i += 1
        if i < len(ordered):
            stack[-1] = i + 1
            used[i] = True
            route.append(ordered[i][1])
            stack.append(0)
        else:
            stack.pop()
            route.pop()
            used[stack[-1] - 1] = False
    return route`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 23],
    vars: { ordered: 'sorted', airport: 'from' },
    watch: ['airport', 'i', 'route'],
    iterationColumns: ['airport', 'route'],
  },
  watch: ['from', 'i', 'route'],
  iterationColumns: ['from', 'route'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const sorted = (v.sorted as string[][] | undefined) ?? [];
    const used = (v.used as boolean[] | undefined) ?? [];
    const tickets = v.tickets as string[][];
    // Match each original ticket to a sorted one, so a used sorted ticket fades its edge.
    const taken = new Set<number>();
    const g = airports(ctx, (k) => {
      const j = sorted.findIndex((t, x) => !taken.has(x) && t[0] === tickets[k][0] && t[1] === tickets[k][1]);
      if (j < 0) return false;
      taken.add(j);
      return used[j];
    });
    g.point('from', v.from, 'blue');
    const route = v.route as Value[] | undefined;
    const r = route ? array('route', route) : undefined;
    let message: Visual['message'];
    if (ctx.line === 14) message = { text: `Fly ${sorted[v.i as number][0]} → ${sorted[v.i as number][1]}`, tone: 'success' };
    if (ctx.line === 18) {
      message = { text: `Dead end at ${v.from}: undo the last ticket`, tone: 'danger' };
      if (r) mark(r, [[route!.length - 1, 'mismatch']]);
    }
    const s = sorted.length ? { ...array('sorted-tickets', sorted.map((t) => `${t[0]}→${t[1]}`), 'sorted tickets (faded: used)'), compact: true } : undefined;
    if (s) mark(s, used.map((u, k) => [k, u ? 'done' : (k === v.i ? 'active' : 'compare')] as [number, 'done' | 'active' | 'compare']).filter(([, st]) => st !== 'compare'));
    return visual(ctx, [g.g, s, r], message);
  },
};

// ════════════════════════════ Solution 2: Hierholzer ════════════════════════════
const hierholzer: SolutionSource = {
  name: 'Hierholzer',
  approach:
    'Keep each airport\'s destinations sorted, so the smallest is taken first (popped from the end of a reversed list). ' +
    'Walk with a stack: from the top airport, take its next ticket and push the destination. When the top has no tickets left, ' +
    'it can only be the end of what is left of the trip: move it to route. Every airport is added once its tickets are all used, ' +
    'so route comes out backwards; reverse it at the end. No step is ever undone.',
  complexity: { time: 'O(E log E)', space: 'O(E)' },
  functionName: 'findItinerary',
  code: `function findItinerary(tickets) {
    const sorted = [...tickets].sort((a, b) => (a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0));
    const adj = new Map();
    for (const [from, to] of sorted) {
        if (!adj.has(from)) {
            adj.set(from, []);
        }
        adj.get(from).push(to);
    }
    const route = [];
    const stack = ['JFK'];
    while (stack.length > 0) {
        const top = stack[stack.length - 1];
        const next = adj.get(top);
        if (next !== undefined && next.length > 0) {
            stack.push(next.pop());
        } else {
            route.push(stack.pop());
        }
    }
    return route.reverse();
}`,
  python: {
    functionName: 'find_itinerary',
    approach:
      'Keep each airport\'s destinations in reverse order, so pop() takes the smallest from the end in O(1). ' +
      'Walk with a stack: from the top airport, take its next ticket and push the destination. When the top has no tickets left, ' +
      'it can only be the end of what is left of the trip: move it to route. Every airport is added once its tickets are all used, ' +
      'so route comes out backwards; reverse it at the end. No step is ever undone. ' +
      'defaultdict(list) gives an empty list for an airport that no ticket leaves from.',
    code: `from collections import defaultdict


def find_itinerary(tickets: list[list[str]]) -> list[str]:
    adj = defaultdict(list)
    for src, dst in sorted(tickets, reverse=True):
        adj[src].append(dst)
    route = []
    stack = ["JFK"]
    while stack:
        top = stack[-1]
        if adj[top]:
            stack.append(adj[top].pop())
        else:
            route.append(stack.pop())
    return route[::-1]`,
    lines: [0, 0, 0, 1, 3, 4, 8, 10, 11, 12, 13, 15, 16, 17, 18, 21],
    vars: { src: 'from', dst: 'to' },
    watch: ['top', 'stack', 'route'],
    iterationColumns: ['top', 'stack', 'route'],
  },
  watch: ['top', 'stack', 'route'],
  iterationColumns: ['top', 'stack', 'route'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const adj = v.adj as Map<Value, Value[]> | undefined;
    const tickets = v.tickets as string[][];
    // A ticket is used when it is no longer in adj. Count what is left per pair.
    const left = new Map<string, number>();
    adj?.forEach((list, from) => list.forEach((to) => left.set(`${from}>${to}`, (left.get(`${from}>${to}`) ?? 0) + 1)));
    const g = airports(ctx, (k) => {
      if (!adj || ctx.line < 10) return false;
      const key = `${tickets[k][0]}>${tickets[k][1]}`;
      const n = left.get(key) ?? 0;
      if (n > 0) {
        left.set(key, n - 1);
        return false;
      }
      return true;
    });
    g.point('top', v.top, 'blue');
    let message: Visual['message'];
    if (ctx.line === 15 && ctx.kind === 'test') {
      message = ctx.cond ? { text: `Take ${v.top}'s smallest ticket left`, tone: 'info' } : { text: `${v.top} has no tickets left: it goes to route`, tone: 'warning' };
    }
    const stack = v.stack as Value[] | undefined;
    const route = v.route as Value[] | undefined;
    return visual(ctx, [g.g, stack ? array('stack', stack, 'stack (top →)') : undefined, route ? array('route', route, 'route (backwards until the end)') : undefined], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const reconstructItinerary = defineProblem({
  id: 'reconstruct-itinerary',
  title: 'Reconstruct Itinerary',
  difficulty: 'Hard',
  category: 'Advanced Graphs',
  url: 'https://neetcode.io/problems/reconstruct-flight-path',
  description:
    'You are given a list of airline tickets, tickets[i] = [from, to]. Reconstruct the itinerary in order and return it. ' +
    'It starts at "JFK" and uses every ticket exactly once. If several itineraries are valid, return the one that comes first in alphabetical order.',
  solutions: [backtracking, hierholzer],
});
