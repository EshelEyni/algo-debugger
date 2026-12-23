import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, visual } from './draw';
import { callsArray, outArray } from './design';
import { drawTrie } from './trees';

/*
 * Implement Trie (Prefix Tree) (NeetCode 150 · Tries)
 * The problem is a class with insert, search and startsWith. The app steps one function, so each solution is a
 * function that runs a list of calls, like the problem's examples (see LRU Cache).
 *
 * Two solutions:
 * - List of words: keep the words in an array; search and startsWith check every word (O(n · L) per call)
 * - Trie:          one node per prefix; a word is a path of letters from the root (O(L) per call)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  {
    name: 'Example 1',
    args: [
      ['Trie', 'insert', 'search', 'search', 'startsWith', 'insert', 'search'],
      [[], ['dog'], ['dog'], ['do'], ['do'], ['do'], ['do']],
    ],
    expected: [null, null, true, false, true, null, true],
  },
  {
    name: 'Shared prefixes',
    args: [
      ['Trie', 'insert', 'insert', 'search', 'startsWith', 'search', 'startsWith'],
      [[], ['car'], ['cat'], ['ca'], ['ca'], ['cat'], ['dog']],
    ],
    expected: [null, null, null, false, true, true, false],
  },
];

// ════════════════════════════ Solution 1: List of words ════════════════════════════
const list: SolutionSource = {
  name: 'List of words',
  approach:
    'insert adds the word to an array. search looks for an equal word; startsWith looks for a word that starts with the prefix. ' +
    'Both check every stored word, so each call costs O(n · L) for n words of length L.',
  complexity: { time: 'O(n · L) per search', space: 'O(total letters)' },
  functionName: 'runTrie',
  code: `function runTrie(ops, args) {
    let words = [];
    const out = [];
    for (let i = 0; i < ops.length; i++) {
        const op = ops[i];
        const word = args[i][0];
        if (op === 'Trie') {
            words = [];
            out.push(null);
        } else if (op === 'insert') {
            words.push(word);
            out.push(null);
        } else {
            let found = false;
            for (const w of words) {
                if (op === 'search' ? w === word : w.startsWith(word)) {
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
    functionName: 'run_trie',
    code: `def run_trie(ops: list[str], args: list[list[str]]) -> list[bool | None]:
    words = []
    out = []
    for i, op in enumerate(ops):
        if op == "Trie":
            words = []
            out.append(None)
            continue
        word = args[i][0]
        if op == "insert":
            words.append(word)
            out.append(None)
        else:
            found = False
            for w in words:
                if w == word or (op == "startsWith" and w.startswith(word)):
                    found = True
                    break
            out.append(found)
    return out`,
    lines: [1, 2, 3, 4, 7, 8, 9, 9, 6, 10, 11, 12, 13, 14, 15, 16, 17, 18, 21, 24],
    watch: ['op', 'word', 'w', 'found'],
    iterationColumns: ['op', 'word', 'out'],
  },
  watch: ['op', 'word', 'w', 'found'],
  iterationColumns: ['op', 'word', 'out'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const words = (v.words as Value[] | undefined) ?? [];
    const a = array('words', words);
    let message: Visual['message'];
    if (v.w !== undefined) {
      const k = words.indexOf(v.w);
      mark(a, [[k, 'compare']]);
      lift(a, k);
      if (ctx.line === 16 && ctx.kind === 'test') {
        mark(a, [[k, ctx.cond ? 'match' : 'mismatch']]);
        const how = v.op === 'search' ? 'equals' : 'starts with';
        message = { text: `"${v.w}" ${ctx.cond ? how : `does not ${v.op === 'search' ? 'equal' : 'start with'}`} "${v.word}"`, tone: ctx.cond ? 'success' : 'info' };
      }
    }
    return visual(ctx, [callsArray(v), a, outArray(v)], message);
  },
};

// ════════════════════════════ Solution 2: Trie ════════════════════════════
const trie: SolutionSource = {
  name: 'Trie',
  approach:
    'Each node stands for a prefix and has a map from the next letter to a child node. end marks the nodes where a word ends. ' +
    'All three calls walk from the root, one letter at a time. insert creates missing nodes and marks the last one. ' +
    'search and startsWith stop at a missing letter (not found). At the end, search also needs end; startsWith does not.',
  complexity: { time: 'O(L) per call', space: 'O(total letters)' },
  functionName: 'runTrie',
  code: `function runTrie(ops, args) {
    let root = null;
    const out = [];
    for (let i = 0; i < ops.length; i++) {
        const op = ops[i];
        const word = args[i][0];
        if (op === 'Trie') {
            root = { children: new Map(), end: false };
            out.push(null);
            continue;
        }
        let node = root;
        let found = true;
        for (const ch of word) {
            if (!node.children.has(ch)) {
                if (op !== 'insert') {
                    found = false;
                    break;
                }
                node.children.set(ch, { children: new Map(), end: false });
            }
            node = node.children.get(ch);
        }
        if (op === 'insert') {
            node.end = true;
            out.push(null);
        } else if (op === 'search') {
            out.push(found && node.end);
        } else {
            out.push(found);
        }
    }
    return out;
}`,
  python: {
    functionName: 'run_trie',
    code: `def run_trie(ops: list[str], args: list[list[str]]) -> list[bool | None]:
    root = None
    out = []
    for i, op in enumerate(ops):
        if op == "Trie":
            root = TrieNode()
            out.append(None)
            continue
        word = args[i][0]
        node = root
        found = True
        for ch in word:
            if ch not in node.children:
                if op != "insert":
                    found = False
                    break
                node.children[ch] = TrieNode()
            node = node.children[ch]
        if op == "insert":
            node.end = True
            out.append(None)
        elif op == "search":
            out.append(found and node.end)
        else:
            out.append(found)
    return out


class TrieNode:
    def __init__(self):
        self.children = {}
        self.end = False`,
    lines: [1, 2, 3, 4, 7, 8, 9, 10, 6, 12, 13, 14, 15, 16, 17, 18, 20, 22, 24, 25, 26, 27, 28, 29, 30, 33, 0, 0, 0, 0, 0, 0],
    watch: ['op', 'word', 'ch', 'found'],
    iterationColumns: ['op', 'word', 'out'],
  },
  watch: ['op', 'word', 'ch', 'found'],
  iterationColumns: ['op', 'word', 'out'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTrie('trie', 'trie (green: a word ends here)', v.root);
    t.point('node', v.node, 'blue');
    if (v.node) t.paint(v.node, 'active');
    let message: Visual['message'];
    if (ctx.line === 16 && ctx.kind === 'test' && ctx.cond) message = { text: `No "${v.ch}" here: "${v.word}" is not in the trie`, tone: 'warning' };
    if (ctx.line === 20) message = { text: `Add a node for "${v.ch}"`, tone: 'info' };
    if (ctx.line === 28) {
      const node = v.node as Record<string, Value>;
      if (!v.found) message = { text: `"${v.word}" is not in the trie`, tone: 'warning' };
      else message = node.end ? { text: `"${v.word}" ends here: found`, tone: 'success' } : { text: `"${v.word}" is only a prefix here, not a word`, tone: 'warning' };
    }
    return visual(ctx, [t.g, callsArray(v), outArray(v)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const implementTriePrefixTree = defineProblem({
  id: 'implement-trie-prefix-tree',
  title: 'Implement Trie (Prefix Tree)',
  difficulty: 'Medium',
  category: 'Tries',
  url: 'https://neetcode.io/problems/implement-prefix-tree',
  description:
    'Implement a prefix tree (trie) class: insert(word) adds a word; search(word) returns true if that exact word was inserted; ' +
    'startsWith(prefix) returns true if any inserted word starts with prefix.',
  solutions: [list, trie],
});
