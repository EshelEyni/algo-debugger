import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, graph, mark, visual } from './draw';

/*
 * Cheapest Flights Within K Stops (NeetCode 150 · Advanced Graphs)
 * Find the cheapest route from src to dst that uses at most k + 1 flights (k stops in between).
 *
 * Two solutions:
 * - Bellman-Ford: k + 1 rounds; round r finds the cheapest prices using at most r flights (O(k · (n + E)))
 * - BFS by stops: each level of the queue adds one more flight; keep a city only if it got cheaper (exponential in k in the worst case)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [4, [[0, 1, 200], [1, 2, 100], [1, 3, 300], [2, 3, 100]], 0, 3, 1], expected: 500 },
  { name: 'Example 2', args: [3, [[1, 0, 100], [1, 2, 200], [0, 2, 100]], 1, 2, 1], expected: 200 },
  { name: 'The cheap route has too many stops', args: [4, [[0, 1, 100], [1, 2, 100], [2, 3, 100], [0, 3, 500]], 0, 3, 1], expected: 500 },
];

const show = (d: Value) => (d === Infinity || d === undefined ? '∞' : String(d));

/** The flights with their prices, each city's best price below it, and src / dst marked. */
function network(ctx: StepContext, price: (city: number) => Value) {
  const v = ctx.vars;
  const n = v.n as number;
  const flights = v.flights as number[][];
  const cities = Array.from({ length: n }, (_, i) => i);
  const g = graph('flights-graph', 'flights (price on each edge, best price from src below each city)', cities, flights.map(([a, b]) => [a, b] as [Value, Value]), true);
  for (const [a, b, p] of flights) g.label(a, b, String(p));
  for (const x of cities) g.note(x, show(price(x)));
  g.point('src', v.src, 'green');
  g.point('dst', v.dst, 'pink');
  return g;
}

// ════════════════════════════ Solution 1: Bellman-Ford ════════════════════════════
const bellmanFord: SolutionSource = {
  name: 'Bellman-Ford',
  approach:
    'prices[x] is the cheapest known price to reach x. Each round tries every flight once. A round must read the prices from before ' +
    'the round (a copy, next, takes the updates). Otherwise one round could chain two flights. So after round r, prices use at most ' +
    'r flights. Run k + 1 rounds, the most flights allowed.',
  complexity: { time: 'O(k · (n + E))', space: 'O(n)' },
  functionName: 'findCheapestPrice',
  code: `function findCheapestPrice(n, flights, src, dst, k) {
    let prices = new Array(n).fill(Infinity);
    prices[src] = 0;
    for (let round = 1; round <= k + 1; round++) {
        const next = [...prices];
        for (const [from, to, price] of flights) {
            if (prices[from] + price < next[to]) {
                next[to] = prices[from] + price;
            }
        }
        prices = next;
    }
    return prices[dst] === Infinity ? -1 : prices[dst];
}`,
  python: {
    functionName: 'find_cheapest_price',
    approach:
      'prices[x] is the cheapest known price to reach x. Each round tries every flight u → v once. A round must read the prices from before ' +
      'the round (a copy, next_prices, takes the updates). Otherwise one round could chain two flights. So after round r, prices use at most ' +
      'r flights. Run k + 1 rounds, the most flights allowed. float("inf") means "not reached yet": it is bigger than any number.',
    code: `def find_cheapest_price(
    n: int, flights: list[list[int]], src: int, dst: int, k: int
) -> int:
    prices = [float("inf")] * n
    prices[src] = 0
    for round_num in range(1, k + 2):
        next_prices = prices.copy()
        for u, v, price in flights:
            if prices[u] + price < next_prices[v]:
                next_prices[v] = prices[u] + price
        prices = next_prices
    return -1 if prices[dst] == float("inf") else prices[dst]`,
    lines: [1, 0, 0, 2, 3, 4, 5, 6, 7, 8, 11, 13],
    vars: { round_num: 'round', next_prices: 'next', u: 'from', v: 'to' },
    watch: ['round_num', 'u', 'v', 'next_prices'],
    iterationColumns: ['round_num', 'prices', 'next_prices'],
  },
  watch: ['round', 'from', 'to', 'next'],
  iterationColumns: ['round', 'prices', 'next'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const prices = v.prices as Value[] | undefined;
    const next = v.next as Value[] | undefined;
    const g = network(ctx, (x) => (next ?? prices)?.[x]);
    let message: Visual['message'];
    if (v.from !== undefined && ctx.line >= 7 && ctx.line <= 8) {
      g.paintEdge(v.from, v.to, 'active');
      g.paint(v.from, 'compare');
      if (ctx.line === 7 && ctx.kind === 'test') {
        const via = (prices![v.from as number] as number) + (v.price as number);
        message = ctx.cond
          ? { text: `${v.from} → ${v.to}: ${show(prices![v.from as number])} + ${v.price} = ${via}, cheaper than ${show(next![v.to as number])}`, tone: 'success' }
          : { text: `${v.from} → ${v.to}: ${show(via)} is not cheaper than ${show(next![v.to as number])}`, tone: 'info' };
      }
    }
    const p = prices ? { ...array('prices-values', prices.map(show), `prices (at most ${(v.round as number | undefined) === undefined ? 0 : (v.round as number) - 1} flights)`), compact: true } : undefined;
    const nx = next ? { ...array('next-values', next.map(show), `next (at most ${v.round} flights)`), compact: true } : undefined;
    if (nx && prices) mark(nx, next!.map((x, i) => [i, x !== prices[i] ? 'match' : 'dim'] as [number, 'match' | 'dim']).filter(([, s]) => s === 'match'));
    return visual(ctx, [g.g, p, nx], message);
  },
};

// ════════════════════════════ Solution 2: BFS by stops ════════════════════════════
const bfs: SolutionSource = {
  name: 'BFS by stops',
  approach:
    'The queue holds [city, price] pairs. Each level of the BFS takes one more flight, so run at most k + 1 levels. ' +
    'From each pair, try every flight out of the city. Keep the new pair only if it is cheaper than the best price found for that city ' +
    'so far. A pair that is not cheaper can never lead to a cheaper route with fewer flights. ' +
    'A city can enter the same level several times, each time with a lower price. Then all its flights are tried again.',
  complexity: { time: 'Often O(k · E), but exponential in k in the worst case', space: 'O(n + E), plus the queue' },
  functionName: 'findCheapestPrice',
  code: `function findCheapestPrice(n, flights, src, dst, k) {
    const adj = Array.from({ length: n }, () => []);
    for (const [from, to, price] of flights) {
        adj[from].push([to, price]);
    }
    const best = new Array(n).fill(Infinity);
    best[src] = 0;
    let queue = [[src, 0]];
    for (let level = 1; level <= k + 1 && queue.length > 0; level++) {
        const nextQueue = [];
        for (const [city, cost] of queue) {
            for (const [to, price] of adj[city]) {
                if (cost + price < best[to]) {
                    best[to] = cost + price;
                    nextQueue.push([to, cost + price]);
                }
            }
        }
        queue = nextQueue;
    }
    return best[dst] === Infinity ? -1 : best[dst];
}`,
  python: {
    functionName: 'find_cheapest_price',
    approach:
      'The queue holds (city, price) pairs. Each level of the BFS takes one more flight, so run at most k + 1 levels. ' +
      'From each pair, try every flight out of the city. Keep the new pair only if it is cheaper than the best price found for that city ' +
      'so far. A pair that is not cheaper can never lead to a cheaper route with fewer flights. ' +
      'Each level builds a new list, so a plain list is enough and no deque is needed.',
    code: `def find_cheapest_price(
    n: int, flights: list[list[int]], src: int, dst: int, k: int
) -> int:
    adj = [[] for _ in range(n)]
    for u, v, price in flights:
        adj[u].append((v, price))
    best = [float("inf")] * n
    best[src] = 0
    queue = [(src, 0)]
    for level in range(1, k + 2):
        next_queue = []
        for city, cost in queue:
            for v, price in adj[city]:
                if cost + price < best[v]:
                    best[v] = cost + price
                    next_queue.append((v, cost + price))
        queue = next_queue
    return -1 if best[dst] == float("inf") else best[dst]`,
    lines: [1, 0, 0, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 19, 21],
    vars: { u: 'from', v: 'to', next_queue: 'nextQueue' },
    watch: ['level', 'city', 'cost', 'best'],
    iterationColumns: ['level', 'queue', 'best'],
  },
  watch: ['level', 'city', 'cost', 'best'],
  iterationColumns: ['level', 'queue', 'best'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const best = v.best as Value[] | undefined;
    const g = network(ctx, (x) => best?.[x]);
    const queue = (v.queue as number[][] | undefined) ?? [];
    queue.forEach(([c]) => g.paint(c, 'compare'));
    g.point('city', v.city, 'blue');
    if (v.city !== undefined && v.to !== undefined && ctx.line >= 13 && ctx.line <= 15) g.paintEdge(v.city, v.to, 'active');
    let message: Visual['message'];
    if (ctx.line === 13 && ctx.kind === 'test') {
      const via = (v.cost as number) + (v.price as number);
      message = ctx.cond
        ? { text: `${v.city} → ${v.to} for ${via}, cheaper than ${show(best![v.to as number])}: keep it`, tone: 'success' }
        : { text: `${v.city} → ${v.to} for ${via} is not cheaper than ${show(best![v.to as number])}: drop it`, tone: 'info' };
    }
    const pairs = (x: number[][]) => x.map(([c, p]) => `${c}:${p}`);
    const q = v.queue ? { ...array('queue-pairs', pairs(queue), `queue (city:price, ${(v.level as number | undefined) === undefined ? 0 : (v.level as number) - 1} flights)`), compact: true } : undefined;
    const nq = v.nextQueue ? { ...array('next-queue-pairs', pairs(v.nextQueue as number[][]), `next queue (${v.level} flights)`), compact: true } : undefined;
    return visual(ctx, [g.g, q, nq], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const cheapestFlightsWithinKStops = defineProblem({
  id: 'cheapest-flights-within-k-stops',
  title: 'Cheapest Flights Within K Stops',
  difficulty: 'Medium',
  category: 'Advanced Graphs',
  url: 'https://neetcode.io/problems/cheapest-flight-path',
  description:
    'There are n cities, 0 to n - 1, and flights[i] = [from, to, price]. Return the cheapest price from src to dst with at most k stops ' +
    '(at most k + 1 flights). If there is no such route, return -1.',
  solutions: [bellmanFord, bfs],
});
