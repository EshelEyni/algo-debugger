import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, graph, visual } from './draw';

/*
 * Word Ladder (NeetCode 150 · Graphs)
 * Think of each word as a node, with an edge between words that differ in one letter.
 * The answer is the shortest path from beginWord to endWord, counted in words, so BFS finds it.
 * The graph drawn here is only a picture: the solutions find neighbors themselves.
 *
 * Two solutions:
 * - Compare with every word: a word's neighbors are the list words one letter apart (O(N² · L))
 * - Wildcard patterns:        "cat" fits "*at", "c*t" and "ca*"; words that share a pattern are neighbors (O(N · L²))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['cat', 'sag', ['bat', 'bag', 'sag', 'dag', 'dot']], expected: 4 },
  { name: 'Example 2', args: ['cat', 'sag', ['bat', 'bag', 'sat', 'dag', 'dot']], expected: 0 },
];

const oneApart = (a: string, b: string) => a.length === b.length && [...a].filter((ch, i) => ch !== b[i]).length === 1;

/** The word graph: seen words faded, this level yellow, the next level blue, endWord green when reached. */
function wordGraph(ctx: StepContext) {
  const v = ctx.vars;
  const words = [...new Set([v.beginWord as string, ...(v.wordList as string[])])];
  const edges: [Value, Value][] = [];
  words.forEach((a, i) => words.slice(i + 1).forEach((b) => oneApart(a, b) && edges.push([a, b])));
  const g = graph('words', 'words (an edge: one letter apart)', words, edges);
  const seen = v.seen as Set<string> | undefined;
  const queue = (v.queue as string[] | undefined) ?? [];
  const next = (v.next as string[] | undefined) ?? [];
  seen?.forEach((w) => g.paint(w, 'done'));
  queue.forEach((w) => g.paint(w, 'compare'));
  next.forEach((w) => g.paint(w, 'active'));
  g.point('word', v.word, 'blue');
  g.point('cand', v.cand, 'orange');
  if (v.word !== undefined && v.cand !== undefined) g.paintEdge(v.word, v.cand, 'active');
  return g;
}

function levelArrays(ctx: StepContext) {
  const v = ctx.vars;
  const queue = v.queue as string[] | undefined;
  const next = v.next as string[] | undefined;
  return [
    queue ? array('queue-words', queue, `queue (${v.steps ?? 1} word${v.steps === 1 ? '' : 's'} from beginWord)`) : undefined,
    next ? array('next-words', next, 'next (one more word)') : undefined,
  ];
}

function message(ctx: StepContext, foundLine: number): Visual['message'] {
  const v = ctx.vars;
  if (ctx.line === 2 && ctx.kind === 'test' && ctx.cond) return { text: `"${v.endWord}" is not in the word list: no ladder`, tone: 'danger' };
  if (ctx.line === foundLine && ctx.kind === 'test' && ctx.cond) return { text: `Reached "${v.endWord}" in ${v.steps} words`, tone: 'success' };
  return undefined;
}

// ════════════════════════════ Solution 1: Compare with every word ════════════════════════════
const compareAll: SolutionSource = {
  name: 'Compare with every word',
  approach:
    'BFS one level at a time: queue holds the words that are `steps` words from beginWord. For each word, ' +
    'check every word in the list; one that is one letter apart and not seen yet goes into next. ' +
    'The first level that holds endWord gives the answer. Comparing with every word costs O(N · L) per word.',
  complexity: { time: 'O(N² · L)', space: 'O(N)' },
  functionName: 'ladderLength',
  code: `function ladderLength(beginWord, endWord, wordList) {
    if (!wordList.includes(endWord)) {
        return 0;
    }
    const seen = new Set([beginWord]);
    let queue = [beginWord];
    let steps = 1;
    while (queue.length > 0) {
        const next = [];
        for (const word of queue) {
            if (word === endWord) {
                return steps;
            }
            for (const cand of wordList) {
                if (seen.has(cand) || !oneApart(word, cand)) {
                    continue;
                }
                seen.add(cand);
                next.push(cand);
            }
        }
        queue = next;
        steps++;
    }
    return 0;
}

// True when a and b differ in exactly one letter.
function oneApart(a, b) {
    let diff = 0;
    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) {
            diff++;
        }
    }
    return diff === 1;
}`,
  python: {
    functionName: 'ladder_length',
    approach:
      'BFS one level at a time: queue holds the words that are `steps` words from begin_word. For each word, ' +
      'check every word in the list; one that is one letter apart and not seen yet goes into next_words. ' +
      'The first level that holds end_word gives the answer. Comparing with every word costs O(N · L) per word. ' +
      'zip(a, b) pairs up the letters of two words. True counts as 1, so sum() counts the letters that differ.',
    code: `def ladder_length(begin_word: str, end_word: str, word_list: list[str]) -> int:
    if end_word not in word_list:
        return 0
    seen = {begin_word}
    queue = [begin_word]
    steps = 1
    while queue:
        next_words = []
        for word in queue:
            if word == end_word:
                return steps
            for cand in word_list:
                if cand in seen or not one_apart(word, cand):
                    continue
                seen.add(cand)
                next_words.append(cand)
        queue = next_words
        steps += 1
    return 0


# True when a and b differ in exactly one letter.
def one_apart(a: str, b: str) -> bool:
    return sum(x != y for x, y in zip(a, b)) == 1`,
    lines: [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 18, 19, 22, 23, 25, 0, 0, 0, 0, 0],
    vars: { begin_word: 'beginWord', end_word: 'endWord', word_list: 'wordList', next_words: 'next' },
    watch: ['steps', 'word', 'cand', 'next_words'],
    iterationColumns: ['steps', 'queue'],
  },
  watch: ['steps', 'word', 'cand', 'next'],
  iterationColumns: ['steps', 'queue'],
  cases: CASES,
  visualize(ctx) {
    const g = wordGraph(ctx);
    let msg = message(ctx, 11);
    if (ctx.line === 18) msg = { text: `"${ctx.vars.cand}" is one letter from "${ctx.vars.word}": add it to next`, tone: 'info' };
    return visual(ctx, [g.g, ...levelArrays(ctx)], msg);
  },
};

// ════════════════════════════ Solution 2: Wildcard patterns ════════════════════════════
const patterns: SolutionSource = {
  name: 'Wildcard patterns',
  approach:
    'Replace each letter of a word with "*" to get its patterns: "cat" gives "*at", "c*t" and "ca*". Two words are one letter apart ' +
    'exactly when they share a pattern. First put every word in the bucket of each of its patterns. Then BFS as usual, ' +
    'but a word\'s neighbors are the words in its L buckets, so there is no need to compare with every word.',
  complexity: { time: 'O(N · L²)', space: 'O(N · L²)' },
  functionName: 'ladderLength',
  code: `function ladderLength(beginWord, endWord, wordList) {
    if (!wordList.includes(endWord)) {
        return 0;
    }
    const buckets = new Map();
    for (const word of [beginWord, ...wordList]) {
        for (let i = 0; i < word.length; i++) {
            const pattern = word.slice(0, i) + '*' + word.slice(i + 1);
            if (!buckets.has(pattern)) {
                buckets.set(pattern, []);
            }
            buckets.get(pattern).push(word);
        }
    }
    const seen = new Set([beginWord]);
    let queue = [beginWord];
    let steps = 1;
    while (queue.length > 0) {
        const next = [];
        for (const word of queue) {
            if (word === endWord) {
                return steps;
            }
            for (let i = 0; i < word.length; i++) {
                const pattern = word.slice(0, i) + '*' + word.slice(i + 1);
                for (const cand of buckets.get(pattern)) {
                    if (!seen.has(cand)) {
                        seen.add(cand);
                        next.push(cand);
                    }
                }
            }
        }
        queue = next;
        steps++;
    }
    return 0;
}`,
  python: {
    functionName: 'ladder_length',
    approach:
      'Replace each letter of a word with "*" to get its patterns: "cat" gives "*at", "c*t" and "ca*". Two words are one letter apart ' +
      'exactly when they share a pattern. First put every word in the bucket of each of its patterns. Then BFS as usual, ' +
      'but a word\'s neighbors are the words in its L buckets, so there is no need to compare with every word. ' +
      'defaultdict(list) makes an empty bucket the first time a pattern is used.',
    code: `from collections import defaultdict


def ladder_length(begin_word: str, end_word: str, word_list: list[str]) -> int:
    if end_word not in word_list:
        return 0
    buckets = defaultdict(list)
    for word in [begin_word, *word_list]:
        for i in range(len(word)):
            pattern = word[:i] + "*" + word[i + 1:]
            buckets[pattern].append(word)
    seen = {begin_word}
    queue = [begin_word]
    steps = 1
    while queue:
        next_words = []
        for word in queue:
            if word == end_word:
                return steps
            for i in range(len(word)):
                pattern = word[:i] + "*" + word[i + 1:]
                for cand in buckets[pattern]:
                    if cand not in seen:
                        seen.add(cand)
                        next_words.append(cand)
        queue = next_words
        steps += 1
    return 0`,
    lines: [0, 0, 0, 1, 2, 3, 5, 6, 7, 8, 12, 15, 16, 17, 18, 19, 20, 21, 22, 24, 25, 26, 27, 28, 29, 34, 35, 37],
    vars: { begin_word: 'beginWord', end_word: 'endWord', word_list: 'wordList', next_words: 'next' },
    watch: ['pattern', 'buckets.get(pattern)', 'next_words'],
    iterationColumns: ['word', 'steps'],
  },
  watch: ['pattern', 'buckets.get(pattern)', 'next'],
  iterationColumns: ['word', 'steps'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const bfs = ctx.line >= 15;
    const g = bfs ? wordGraph(ctx) : undefined;
    const buckets = v.buckets as Map<string, string[]> | undefined;
    // The bucket of the current pattern: the words that share it.
    const bucket = v.pattern !== undefined ? buckets?.get(v.pattern as string) : undefined;
    const b = bucket ? array('bucket-words', bucket, `buckets.get("${v.pattern}")`) : undefined;
    let msg = message(ctx, 21);
    if (ctx.line === 12) msg = { text: `"${v.word}" goes into the bucket "${v.pattern}"`, tone: 'info' };
    if (ctx.line === 28) msg = { text: `"${v.cand}" shares the pattern "${v.pattern}": add it to next`, tone: 'info' };
    return visual(ctx, [g?.g, b, ...(bfs ? levelArrays(ctx) : [])], msg);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const wordLadder = defineProblem({
  id: 'word-ladder',
  title: 'Word Ladder',
  difficulty: 'Hard',
  category: 'Graphs',
  url: 'https://neetcode.io/problems/word-ladder',
  description:
    'You are given two words, beginWord and endWord, and a list of words wordList. All words have the same length. ' +
    'A ladder changes one letter at a time, and every word after beginWord must be in wordList. ' +
    'Return the number of words in the shortest ladder from beginWord to endWord (counting both), or 0 if there is none.',
  solutions: [compareAll, patterns],
});
