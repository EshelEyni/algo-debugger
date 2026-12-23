import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { array, lift, mapArray, mark, pointer, visual } from './draw';

/*
 * Hand of Straights (NeetCode 150 · Greedy)
 * Split the cards into groups of groupSize consecutive values. The smallest card left must start a group,
 * because nothing smaller is left to come before it.
 *
 * Two solutions:
 * - Sort and remove: always take the smallest card and remove its run from a sorted list (O(n²))
 * - Count map:       count each value; for each value in order, start count[value] runs at once (O(n log n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 2, 4, 2, 3, 5, 3, 4], 4], expected: true },
  { name: 'Example 2', args: [[1, 2, 3, 3, 4, 5, 6, 7], 4], expected: false },
];

// ════════════════════════════ Solution 1: Sort and remove ════════════════════════════
const SORT_CODE = `function isNStraightHand(hand, groupSize) {
    if (hand.length % groupSize !== 0) {
        return false;
    }
    const left = [...hand].sort((a, b) => a - b);
    while (left.length > 0) {
        const start = left[0];
        for (let x = start; x < start + groupSize; x++) {
            const k = left.indexOf(x);
            if (k === -1) {
                return false;
            }
            left.splice(k, 1);
        }
    }
    return true;
}`;

const sortRemove: SolutionSource = {
  name: 'Sort and remove',
  approach:
    'If the cards do not split into whole groups, the answer is false. Sort the cards. The smallest card left must start a group, ' +
    'so the group is start, start + 1, ..., start + groupSize - 1. Find and remove each of them. If one is missing, the answer is false.',
  complexity: { time: 'O(n²)', space: 'O(n)' },
  functionName: 'isNStraightHand',
  code: SORT_CODE,
  python: {
    functionName: 'is_n_straight_hand',
    approach:
      'If the cards do not split into whole groups, the answer is false. Sort the cards. The smallest card left must start a group, ' +
      'so the group is start, start + 1, ..., start + group_size - 1. Find and remove each of them. If one is missing, the answer is false. ' +
      'left.remove(x) removes the first x. Both "x in left" and remove scan the list, so each costs O(n).',
    code: `def is_n_straight_hand(hand: list[int], group_size: int) -> bool:
    if len(hand) % group_size != 0:
        return False
    left = sorted(hand)
    while left:
        start = left[0]
        for x in range(start, start + group_size):
            if x not in left:
                return False
            left.remove(x)
    return True`,
    lines: [1, 2, 3, 5, 6, 7, 8, 10, 11, 13, 16],
    vars: { group_size: 'groupSize' },
    // Python does not need the index k of card x, but the drawing does.
    convert: (v) => (v.left && v.x !== undefined ? { ...v, k: (v.left as number[]).indexOf(v.x as number) } : v),
    watch: ['start', 'x', 'x in left', 'left'],
    iterationColumns: ['start', 'left'],
  },
  watch: ['start', 'x', 'k', 'left'],
  iterationColumns: ['start', 'left'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const left = v.left as number[] | undefined;
    let row;
    let message: Visual['message'];
    if (left) {
      row = array('left', left, 'left (sorted cards not used yet)');
      const k = v.k as number | undefined;
      if (ctx.line === lineOf(SORT_CODE, 'left.splice') && k !== undefined) {
        mark(row, [[k, 'match']]);
        lift(row, k);
        message = { text: `Use ${left[k]} in the group that starts at ${v.start}`, tone: 'success' };
      }
      if (ctx.line === lineOf(SORT_CODE, 'return false', 2)) message = { text: `${v.x} is missing: the group from ${v.start} cannot be finished`, tone: 'danger' };
    }
    if (ctx.line === lineOf(SORT_CODE, 'const start')) message = { text: `${left![0]} is the smallest card left: it must start a group`, tone: 'info' };
    return visual(ctx, [array('hand', v.hand as Value[]), row], message);
  },
};

// ════════════════════════════ Solution 2: Count map ════════════════════════════
const COUNT_CODE = `function isNStraightHand(hand, groupSize) {
    if (hand.length % groupSize !== 0) {
        return false;
    }
    const count = new Map();
    for (const x of hand) {
        count.set(x, (count.get(x) ?? 0) + 1);
    }
    const values = [...count.keys()].sort((a, b) => a - b);
    for (const start of values) {
        const need = count.get(start);
        if (need === 0) {
            continue;
        }
        for (let x = start; x < start + groupSize; x++) {
            if ((count.get(x) ?? 0) < need) {
                return false;
            }
            count.set(x, count.get(x) - need);
        }
    }
    return true;
}`;

const countMap: SolutionSource = {
  name: 'Count map',
  approach:
    'Count each card value. Go through the values from smallest. If start still has need cards left, each of them must start a group ' +
    '(nothing smaller is left). So start need groups at once: take need cards of start, start + 1, ..., start + groupSize - 1. ' +
    'If some value has fewer than need, the answer is false.',
  complexity: { time: 'O(n log n)', space: 'O(n)' },
  functionName: 'isNStraightHand',
  code: COUNT_CODE,
  python: {
    functionName: 'is_n_straight_hand',
    approach:
      'Count each card value with a Counter. Go through the values from smallest. If start still has need cards left, each of them must start a group ' +
      '(nothing smaller is left). So start need groups at once: take need cards of start, start + 1, ..., start + group_size - 1. ' +
      'If some value has fewer than need, the answer is false. A Counter gives 0 for a missing value.',
    code: `from collections import Counter


def is_n_straight_hand(hand: list[int], group_size: int) -> bool:
    if len(hand) % group_size != 0:
        return False
    count = Counter(hand)
    values = sorted(count)
    for start in values:
        need = count[start]
        if need == 0:
            continue
        for x in range(start, start + group_size):
            if count[x] < need:
                return False
            count[x] -= need
    return True`,
    lines: [0, 0, 0, 1, 2, 3, 5, 9, 10, 11, 12, 13, 15, 16, 17, 19, 22],
    vars: { group_size: 'groupSize' },
    watch: ['start', 'need', 'x', 'count'],
    iterationColumns: ['start', 'need', 'count'],
  },
  watch: ['start', 'need', 'x', 'count'],
  iterationColumns: ['start', 'need', 'count'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const count = v.count as Map<Value, Value> | undefined;
    const values = v.values as number[] | undefined;
    let row;
    if (count && values) {
      const sorted = new Map(values.map((k) => [k, count.get(k)!]));
      row = { ...mapArray('count-values', sorted, 'count (labels: card values)'), compact: true };
      const xi = values.indexOf(v.x as number);
      const si = values.indexOf(v.start as number);
      mark(row, values.map((k, idx) => [idx, count.get(k) === 0 ? 'dim' : 'compare'] as [number, 'dim' | 'compare']));
      if (xi >= 0) {
        mark(row, [[xi, 'active']]);
        lift(row, xi);
      }
      pointer(row, 'start', si >= 0 ? si : undefined, 'green');
      pointer(row, 'x', xi >= 0 && v.x !== v.start ? xi : undefined, 'blue');
    } else if (count) {
      row = mapArray('count-values', count as Map<Value, Value>, 'count (labels: card values)');
    }
    let message: Visual['message'];
    if (ctx.line === lineOf(COUNT_CODE, 'if (need === 0)') && ctx.kind === 'test') message = ctx.cond ? { text: `Every ${v.start} is already in a group`, tone: 'info' } : { text: `${v.need} card(s) of ${v.start} are left: start ${v.need} group(s) here`, tone: 'info' };
    if (ctx.line === lineOf(COUNT_CODE, 'if ((count.get(x)') && ctx.kind === 'test') message = ctx.cond ? { text: `Only ${count!.get(v.x as number) ?? 0} card(s) of ${v.x}, but ${v.need} needed`, tone: 'danger' } : { text: `Take ${v.need} card(s) of ${v.x}`, tone: 'success' };
    return visual(ctx, [array('hand', v.hand as Value[]), row], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const handOfStraights = defineProblem({
  id: 'hand-of-straights',
  title: 'Hand of Straights',
  difficulty: 'Medium',
  category: 'Greedy',
  url: 'https://neetcode.io/problems/hand-of-straights',
  description:
    'You are given an integer array hand, where hand[i] is the value on a card, and an integer groupSize. ' +
    'Return true if the cards can be split into groups of groupSize cards each, where each group holds consecutive values.',
  solutions: [sortRemove, countMap],
});
