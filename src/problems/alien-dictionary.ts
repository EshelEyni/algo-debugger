import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, graph, lift, mark, pointer, range, visual } from './draw';

/*
 * Alien Dictionary (NeetCode 150 · Advanced Graphs)
 * The words are sorted in an unknown alphabet. Two neighbor words first differ at some letter: there, the letter of
 * the first word comes earlier. Each such pair is an edge "a before b". A valid alphabet is a topological order of the letters.
 *
 * Two solutions (both build the same graph first):
 * - Kahn's algorithm: repeatedly take a letter that nothing must come before
 * - Depth first:      a letter is finished after everything that must come after it; reverse the finishing order
 *
 * Any valid order is accepted. Each solution's cases list the order that solution finds.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const BUILD = `    const adj = new Map();
    for (const w of words) {
        for (const ch of w) {
            if (!adj.has(ch)) {
                adj.set(ch, new Set());
            }
        }
    }
    for (let i = 0; i + 1 < words.length; i++) {
        const a = words[i];
        const b = words[i + 1];
        const len = Math.min(a.length, b.length);
        if (a.length > b.length && a.slice(0, len) === b.slice(0, len)) {
            return '';
        }
        for (let j = 0; j < len; j++) {
            if (a[j] !== b[j]) {
                adj.get(a[j]).add(b[j]);
                break;
            }
        }
    }`;

/** The letter graph so far, and the pair of words being compared. */
function draw(ctx: StepContext) {
  const v = ctx.vars;
  const adj = v.adj as Map<Value, Set<Value>> | undefined;
  const letters = adj ? [...adj.keys()] : [];
  const edges: [Value, Value][] = [];
  adj?.forEach((set, a) => set.forEach((b) => edges.push([a, b])));
  const g = graph('letters', 'letters (arrow: comes before)', letters, edges, true);
  const items: (ReturnType<typeof array> | undefined)[] = [];
  let message: Visual['message'];
  if (v.a !== undefined && v.b !== undefined) {
    const a = array('a-letters', (v.a as string).split(''), `a = words[${v.i}]`);
    const b = array('b-letters', (v.b as string).split(''), `b = words[${(v.i as number) + 1}]`);
    const j = v.j as number | undefined;
    if (j !== undefined) {
      mark(a, [...range(0, j, 'match'), [j, 'compare']]);
      mark(b, [...range(0, j, 'match'), [j, 'compare']]);
      pointer(a, 'j', j, 'blue');
      pointer(b, 'j', j, 'blue');
      lift(a, j);
      lift(b, j);
      if (ctx.line === 18 && ctx.kind === 'test' && ctx.cond) {
        g.paintEdge((v.a as string)[j], (v.b as string)[j], 'active');
        message = { text: `First difference: "${(v.a as string)[j]}" comes before "${(v.b as string)[j]}"`, tone: 'success' };
      }
    }
    if (ctx.line === 15) message = { text: `"${v.a}" comes before its own prefix "${v.b}": no valid order`, tone: 'danger' };
    items.push(a, b);
  }
  return { g, items, message };
}

// ════════════════════════════ Solution 1: Kahn's algorithm ════════════════════════════
const kahn: SolutionSource = {
  name: "Kahn's algorithm",
  approach:
    'Build the graph: compare each pair of neighbor words; at their first different letter, add the edge a[j] → b[j]. ' +
    '(If a longer word comes before its own prefix, like "abc" before "ab", no order works.) Then count incoming edges. ' +
    'A letter with none can go first: put it in a queue. Taking a letter removes its edges; letters that reach 0 join the queue. ' +
    'If some letters never reach 0, they wait on each other in a cycle: return "".',
  complexity: { time: 'O(C), C = total letters in words', space: 'O(1) for the 26 letters' },
  functionName: 'foreignDictionary',
  code: `function foreignDictionary(words) {
${BUILD}
    const indegree = new Map();
    for (const ch of adj.keys()) {
        indegree.set(ch, 0);
    }
    for (const set of adj.values()) {
        for (const next of set) {
            indegree.set(next, indegree.get(next) + 1);
        }
    }
    const queue = [...adj.keys()].filter((ch) => indegree.get(ch) === 0);
    let order = '';
    while (queue.length > 0) {
        const ch = queue.shift();
        order += ch;
        for (const next of adj.get(ch)) {
            indegree.set(next, indegree.get(next) - 1);
            if (indegree.get(next) === 0) {
                queue.push(next);
            }
        }
    }
    return order.length === adj.size ? order : '';
}`,
  python: {
    functionName: 'foreign_dictionary',
    approach:
      'Build the graph: compare each pair of neighbor words; at their first different letter, add the edge a[j] → b[j]. ' +
      '(If a longer word comes before its own prefix, like "abc" before "ab", no order works.) Then count incoming edges. ' +
      'A letter with none can go first: put it in a queue. Taking a letter removes its edges; letters that reach 0 join the queue. ' +
      'If some letters never reach 0, they wait on each other in a cycle: return "". ' +
      'The queue is a deque, because popleft is O(1). The letters go into a list, and join makes the string at the end.',
    code: `from collections import deque


def foreign_dictionary(words: list[str]) -> str:
    adj = {ch: set() for word in words for ch in word}
    for i, (a, b) in enumerate(zip(words, words[1:])):
        if len(a) > len(b) and a.startswith(b):
            return ""
        for j in range(min(len(a), len(b))):
            if a[j] != b[j]:
                adj[a[j]].add(b[j])
                break
    indegree = {ch: 0 for ch in adj}
    for nexts in adj.values():
        for nxt in nexts:
            indegree[nxt] += 1
    queue = deque(ch for ch in adj if indegree[ch] == 0)
    order = []
    while queue:
        ch = queue.popleft()
        order.append(ch)
        for nxt in adj[ch]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)
    return "".join(order) if len(order) == len(adj) else ""`,
    lines: [0, 0, 0, 1, 2, 10, 14, 15, 17, 18, 19, 20, 24, 28, 29, 30, 33, 34, 35, 36, 37, 38, 39, 40, 41, 45],
    vars: { nxt: 'next' },
    convert: (v) => (v.order ? { ...v, order: (v.order as string[]).join('') } : v),
    watch: ['a', 'b', 'j', 'order'],
    iterationColumns: ['i', 'a', 'b', 'adj'],
  },
  watch: ['a', 'b', 'j', 'order'],
  iterationColumns: ['i', 'a', 'b', 'adj'],
  cases: [
    { name: 'Example 1', args: [['z', 'o']], expected: 'zo' },
    { name: 'Example 2', args: [['hrn', 'hrf', 'er', 'enn', 'rfnn']], expected: 'hernf' },
    { name: 'A prefix after its word', args: [['abc', 'ab']], expected: '' },
    { name: 'A cycle', args: [['a', 'b', 'a']], expected: '' },
  ],
  visualize(ctx) {
    const v = ctx.vars;
    const { g, items, message } = draw(ctx);
    const indegree = v.indegree as Map<Value, Value> | undefined;
    indegree?.forEach((d, ch) => g.note(ch, `in ${d}`));
    const queue = v.queue as Value[] | undefined;
    queue?.forEach((ch) => g.paint(ch, 'compare'));
    for (const ch of (v.order as string | undefined) ?? '') g.paint(ch, 'match');
    g.point('ch', v.ch, 'blue');
    g.point('next', v.next, 'orange');
    if (v.ch !== undefined && v.next !== undefined) g.paintEdge(v.ch, v.next, 'active');
    const order = v.order as string | undefined;
    return visual(ctx, [g.g, ...items, queue ? array('queue', queue) : undefined, order !== undefined ? array('order-letters', order.split(''), 'order') : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Depth first ════════════════════════════
const dfs: SolutionSource = {
  name: 'Depth first',
  approach:
    'Build the same graph. Then run a depth-first search from each letter, with a stack of [letter, next edge to follow]. ' +
    'state is 1 while a letter is on the current path and 2 when it is finished. Meeting a letter with state 1 means a cycle: return "". ' +
    'A letter finishes after every letter that must come after it, so the finishing order, reversed, is a valid alphabet.',
  complexity: { time: 'O(C), C = total letters in words', space: 'O(1) for the 26 letters' },
  functionName: 'foreignDictionary',
  code: `function foreignDictionary(words) {
${BUILD}
    const state = new Map();
    const out = [];
    for (const start of adj.keys()) {
        if (state.has(start)) {
            continue;
        }
        state.set(start, 1);
        const stack = [[start, 0]];
        while (stack.length > 0) {
            const top = stack[stack.length - 1];
            const [ch, k] = top;
            const nexts = [...adj.get(ch)];
            if (k < nexts.length) {
                top[1]++;
                const next = nexts[k];
                if (state.get(next) === 1) {
                    return '';
                }
                if (!state.has(next)) {
                    state.set(next, 1);
                    stack.push([next, 0]);
                }
            } else {
                state.set(ch, 2);
                out.push(ch);
                stack.pop();
            }
        }
    }
    return out.reverse().join('');
}`,
  python: {
    functionName: 'foreign_dictionary',
    approach:
      'Build the same graph. Then run a depth-first search from each letter, with a stack of [letter, next edge to follow]. ' +
      'state is 1 while a letter is on the current path and 2 when it is finished. Meeting a letter with state 1 means a cycle: return "". ' +
      'A letter finishes after every letter that must come after it, so the finishing order, reversed, is a valid alphabet. ' +
      'A stack entry is a list and not a tuple, because its second value changes.',
    code: `def foreign_dictionary(words: list[str]) -> str:
    adj = {ch: set() for word in words for ch in word}
    for i, (a, b) in enumerate(zip(words, words[1:])):
        if len(a) > len(b) and a.startswith(b):
            return ""
        for j in range(min(len(a), len(b))):
            if a[j] != b[j]:
                adj[a[j]].add(b[j])
                break
    state = {}
    out = []
    for start in adj:
        if start in state:
            continue
        state[start] = 1
        stack = [[start, 0]]
        while stack:
            ch, k = stack[-1]
            nexts = list(adj[ch])
            if k < len(nexts):
                stack[-1][1] += 1
                nxt = nexts[k]
                if state.get(nxt) == 1:
                    return ""
                if nxt not in state:
                    state[nxt] = 1
                    stack.append([nxt, 0])
            else:
                state[ch] = 2
                out.append(ch)
                stack.pop()
    return "".join(reversed(out))`,
    lines: [1, 2, 10, 14, 15, 17, 18, 19, 20, 24, 25, 26, 27, 28, 30, 31, 32, 34, 35, 36, 37, 38, 39, 40, 42, 43, 44, 46, 47, 48, 49, 53],
    vars: { nxt: 'next' },
    watch: ['a', 'b', 'ch', 'out'],
    iterationColumns: ['i', 'a', 'b', 'adj'],
  },
  watch: ['a', 'b', 'ch', 'out'],
  iterationColumns: ['i', 'a', 'b', 'adj'],
  cases: [
    { name: 'Example 1', args: [['z', 'o']], expected: 'zo' },
    { name: 'Example 2', args: [['hrn', 'hrf', 'er', 'enn', 'rfnn']], expected: 'hernf' },
    { name: 'A prefix after its word', args: [['abc', 'ab']], expected: '' },
    { name: 'A cycle', args: [['a', 'b', 'a']], expected: '' },
  ],
  visualize(ctx) {
    const v = ctx.vars;
    const { g, items, message: buildMessage } = draw(ctx);
    let message = buildMessage;
    const state = v.state as Map<Value, Value> | undefined;
    state?.forEach((s, ch) => g.paint(ch, s === 1 ? 'compare' : 'match'));
    g.point('ch', v.ch, 'blue');
    g.point('next', v.next, 'orange');
    if (v.ch !== undefined && v.next !== undefined) g.paintEdge(v.ch, v.next, 'active');
    if (ctx.line === 39 && ctx.kind === 'test' && ctx.cond) {
      g.paint(v.next, 'mismatch');
      message = { text: `"${v.next}" is already on the path: a cycle`, tone: 'danger' };
    }
    if (ctx.line === 48) message = { text: `Everything after "${v.ch}" is placed: "${v.ch}" is finished`, tone: 'success' };
    const stack = v.stack as Value[][] | undefined;
    const out = v.out as Value[] | undefined;
    return visual(ctx, [g.g, ...items, stack ? array('stack-letters', stack.map((x) => x[0]), 'stack (the current path)') : undefined, out ? array('out', out, 'out (finishing order)') : undefined], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const alienDictionary = defineProblem({
  id: 'alien-dictionary',
  title: 'Alien Dictionary',
  difficulty: 'Hard',
  category: 'Advanced Graphs',
  url: 'https://neetcode.io/problems/foreign-dictionary',
  description:
    'A foreign language uses the English lowercase letters, in an unknown order. You are given a list of words sorted in that order. ' +
    'Return a string of the letters in the words, in an order that matches the list. If no order matches, return "". ' +
    'If several orders match, return any of them.',
  solutions: [kahn, dfs],
});
