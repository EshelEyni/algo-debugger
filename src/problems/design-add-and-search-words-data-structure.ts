import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, visual } from './draw';
import { callsArray, outArray } from './design';
import { drawTrie } from './trees';

/*
 * Design Add and Search Words Data Structure (NeetCode 150 · Tries)
 * Like a trie, but search patterns may contain ".", which matches any one letter.
 * The app steps one function, so each solution runs a list of calls, like the problem's examples (see LRU Cache).
 *
 * Two solutions:
 * - List of words: compare the pattern with every stored word of the same length, letter by letter
 * - Trie:          a "." follows every child; an explicit stack of [node, index] tries the branches one by one
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  {
    name: 'Example 1',
    args: [
      ['WordDictionary', 'addWord', 'addWord', 'addWord', 'search', 'search', 'search', 'search'],
      [[], ['day'], ['bay'], ['may'], ['say'], ['day'], ['.ay'], ['b..']],
    ],
    expected: [null, null, null, null, false, true, true, true],
  },
  {
    name: 'Different lengths',
    args: [
      ['WordDictionary', 'addWord', 'addWord', 'search', 'search', 'search'],
      [[], ['bad'], ['bat'], ['ba'], ['..d'], ['b.n']],
    ],
    expected: [null, null, null, false, true, false],
  },
];

// ════════════════════════════ Solution 1: List of words ════════════════════════════
const list: SolutionSource = {
  name: 'List of words',
  approach:
    'addWord stores the word in an array. search compares the pattern with every stored word: the lengths must be equal, ' +
    'and each letter must be equal or a ".". Each search costs O(n · L) for n words of length L.',
  complexity: { time: 'O(n · L) per search', space: 'O(total letters)' },
  functionName: 'runWordDictionary',
  code: `function runWordDictionary(ops, args) {
    let words = [];
    const out = [];
    for (let i = 0; i < ops.length; i++) {
        const op = ops[i];
        const word = args[i][0];
        if (op === 'WordDictionary') {
            words = [];
            out.push(null);
        } else if (op === 'addWord') {
            words.push(word);
            out.push(null);
        } else {
            let found = false;
            for (const w of words) {
                if (w.length !== word.length) {
                    continue;
                }
                let k = 0;
                while (k < w.length && (word[k] === '.' || word[k] === w[k])) {
                    k++;
                }
                if (k === w.length) {
                    found = true;
                    break;
                }
            }
            out.push(found);
        }
    }
    return out;
}`,
  python: {
    functionName: 'run_word_dictionary',
    code: `def run_word_dictionary(ops: list[str], args: list[list[str]]) -> list[bool | None]:
    words = []
    out = []
    for i, op in enumerate(ops):
        if op == "WordDictionary":
            words = []
            out.append(None)
            continue
        word = args[i][0]
        if op == "addWord":
            words.append(word)
            out.append(None)
        else:
            found = False
            for w in words:
                if len(w) != len(word):
                    continue
                k = 0
                while k < len(w) and word[k] in (".", w[k]):
                    k += 1
                if k == len(w):
                    found = True
                    break
            out.append(found)
    return out`,
    lines: [1, 2, 3, 4, 7, 8, 9, 9, 6, 10, 11, 12, 13, 14, 15, 16, 17, 19, 20, 21, 23, 24, 25, 28, 31],
    watch: ['word', 'w', 'k', 'found'],
    iterationColumns: ['op', 'word', 'out'],
  },
  watch: ['word', 'w', 'k', 'found'],
  iterationColumns: ['op', 'word', 'out'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const words = (v.words as Value[] | undefined) ?? [];
    const a = array('words', words);
    let pat: ReturnType<typeof array> | undefined;
    let cur: ReturnType<typeof array> | undefined;
    let message: Visual['message'];
    if (v.w !== undefined) {
      const at = words.indexOf(v.w);
      mark(a, [[at, 'compare']]);
      lift(a, at);
      pat = array('pattern', (v.word as string).split(''), `pattern "${v.word}"`);
      cur = array('stored', (v.w as string).split(''), `word "${v.w}"`);
      const k = v.k as number | undefined;
      if (k !== undefined) {
        mark(pat, Array.from({ length: k }, (_, j) => [j, 'match'] as [number, 'match']));
        mark(cur, Array.from({ length: k }, (_, j) => [j, 'match'] as [number, 'match']));
        pointer(pat, 'k', k, 'blue');
        pointer(cur, 'k', k, 'blue');
      }
      if (ctx.line === 16 && ctx.kind === 'test' && ctx.cond) message = { text: `"${v.w}" has a different length`, tone: 'info' };
      if (ctx.line === 23 && ctx.kind === 'test') {
        message = ctx.cond ? { text: `"${v.w}" fits "${v.word}"`, tone: 'success' } : { text: `"${v.w}" differs at index ${k}`, tone: 'info' };
        if (ctx.cond) mark(a, [[at, 'match']]);
      }
    }
    return visual(ctx, [callsArray(v), a, pat, cur, outArray(v)], message);
  },
};

// ════════════════════════════ Solution 2: Trie ════════════════════════════
const trie: SolutionSource = {
  name: 'Trie',
  approach:
    'addWord inserts the word into a trie, as in Implement Trie. search walks the trie with a stack of [node, k] items: ' +
    'node has matched the first k letters of the pattern. A letter follows its one child. A "." pushes every child, because it may be any letter. ' +
    'Reaching k === word.length at a node with end set means a match.',
  complexity: { time: 'O(L) per add; O(26^dots · L) worst case per search', space: 'O(total letters)' },
  functionName: 'runWordDictionary',
  code: `function runWordDictionary(ops, args) {
    let root = null;
    const out = [];
    for (let i = 0; i < ops.length; i++) {
        const op = ops[i];
        const word = args[i][0];
        if (op === 'WordDictionary') {
            root = { children: new Map(), end: false };
            out.push(null);
        } else if (op === 'addWord') {
            let node = root;
            for (const ch of word) {
                if (!node.children.has(ch)) {
                    node.children.set(ch, { children: new Map(), end: false });
                }
                node = node.children.get(ch);
            }
            node.end = true;
            out.push(null);
        } else {
            let found = false;
            const stack = [[root, 0]];
            while (stack.length > 0 && !found) {
                const [node, k] = stack.pop();
                if (k === word.length) {
                    found = node.end;
                } else if (word[k] === '.') {
                    for (const child of node.children.values()) {
                        stack.push([child, k + 1]);
                    }
                } else if (node.children.has(word[k])) {
                    stack.push([node.children.get(word[k]), k + 1]);
                }
            }
            out.push(found);
        }
    }
    return out;
}`,
  python: {
    functionName: 'run_word_dictionary',
    code: `def run_word_dictionary(ops: list[str], args: list[list[str]]) -> list[bool | None]:
    root = None
    out = []
    for i, op in enumerate(ops):
        if op == "WordDictionary":
            root = TrieNode()
            out.append(None)
            continue
        word = args[i][0]
        if op == "addWord":
            node = root
            for ch in word:
                if ch not in node.children:
                    node.children[ch] = TrieNode()
                node = node.children[ch]
            node.end = True
            out.append(None)
        else:
            found = False
            stack = [(root, 0)]
            while stack and not found:
                node, k = stack.pop()
                if k == len(word):
                    found = node.end
                elif word[k] == ".":
                    for child in node.children.values():
                        stack.append((child, k + 1))
                elif word[k] in node.children:
                    stack.append((node.children[word[k]], k + 1))
            out.append(found)
    return out


class TrieNode:
    def __init__(self):
        self.children = {}
        self.end = False`,
    lines: [1, 2, 3, 4, 7, 8, 9, 9, 6, 10, 11, 12, 13, 14, 16, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 35, 38, 0, 0, 0, 0, 0, 0],
    watch: ['word', 'k', 'word[k] if k < len(word) else None', 'found'],
    iterationColumns: ['op', 'word', 'out'],
    approach:
      'addWord inserts the word into a trie, as in Implement Trie. A small TrieNode class holds a dict of children and the end mark. ' +
      'search walks the trie with a stack of (node, k) items: node has matched the first k letters of the pattern. ' +
      'A letter follows its one child. A "." pushes every child, because it may be any letter. ' +
      'Reaching k == len(word) at a node with end set means a match.',
  },
  watch: ['word', 'k', 'word[k]', 'found'],
  iterationColumns: ['op', 'word', 'out'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTrie('trie', 'trie (green: a word ends here)', v.root);
    for (const [n, k] of (v.stack as Value[][] | undefined) ?? []) t.paint(n, 'compare').note(n, `k ${k}`);
    if (v.node) t.paint(v.node, 'active').point('node', v.node, 'blue');
    if (v.node && v.k !== undefined) t.note(v.node, `k ${v.k}`);
    let message: Visual['message'];
    if (ctx.line === 26) {
      const node = v.node as Record<string, Value>;
      message = node.end ? { text: `All of "${v.word}" matched, and a word ends here`, tone: 'success' } : { text: 'All letters matched, but no word ends here', tone: 'warning' };
    }
    if (ctx.line === 27 && ctx.kind === 'test' && ctx.cond) message = { text: '"." can be any letter: try every child', tone: 'info' };
    return visual(ctx, [t.g, callsArray(v), outArray(v)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const designAddAndSearchWordsDataStructure = defineProblem({
  id: 'design-add-and-search-words-data-structure',
  title: 'Design Add and Search Words Data Structure',
  difficulty: 'Medium',
  category: 'Tries',
  url: 'https://neetcode.io/problems/design-word-search-data-structure',
  description:
    'Design a class with addWord(word), which stores a word, and search(word), which returns true if a stored word matches. ' +
    'In search, the word may contain dots ".", and a dot matches any letter.',
  solutions: [list, trie],
});
