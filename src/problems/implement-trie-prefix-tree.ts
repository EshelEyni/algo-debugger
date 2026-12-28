import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, visual } from './draw';
import { classCalls, classResults, field } from './design';
import { drawTrie } from './trees';

/*
 * Implement Trie (Prefix Tree) (NeetCode 150 · Tries)
 * Each solution is a class with insert, search and startsWith. A test case is a list of calls, like the problem's examples:
 *   ops  = ["Trie", "insert", "search", ...]
 *   args = [[], ["dog"], ["dog"], ...]
 * The app creates the object and makes the calls one by one. It steps through every line of every method.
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
  functionName: 'Trie',
  code: `class Trie {
    constructor() {
        this.words = [];
    }

    insert(word) {
        this.words.push(word);
    }

    search(word) {
        for (const w of this.words) {
            if (w === word) {
                return true;
            }
        }
        return false;
    }

    startsWith(prefix) {
        for (const w of this.words) {
            if (w.startsWith(prefix)) {
                return true;
            }
        }
        return false;
    }
}`,
  python: {
    functionName: 'Trie',
    code: `class Trie:
    def __init__(self):
        self.words = []

    def insert(self, word: str) -> None:
        self.words.append(word)

    def search(self, word: str) -> bool:
        for w in self.words:
            if w == word:
                return True
        return False

    def startsWith(self, prefix: str) -> bool:
        for w in self.words:
            if w.startswith(prefix):
                return True
        return False`,
    lines: [1, 2, 3, 0, 6, 7, 0, 10, 11, 12, 13, 16, 0, 19, 20, 21, 22, 25],
    vars: { self: 'this' },
    watch: ['self.words', 'word', 'prefix', 'w'],
    iterationColumns: ['word', 'prefix', 'self.words'],
  },
  watch: ['this.words', 'word', 'prefix', 'w'],
  iterationColumns: ['word', 'prefix', 'this.words'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const words = field<Value[]>(ctx, 'words') ?? [];
    const a = array('words', words);
    let message: Visual['message'];
    if (v.w !== undefined && ctx.kind !== 'end') {
      const k = words.indexOf(v.w);
      mark(a, [[k, 'compare']]);
      lift(a, k);
      if (ctx.kind === 'test') {
        mark(a, [[k, ctx.cond ? 'match' : 'mismatch']]);
        const isSearch = ctx.method?.name === 'search';
        const how = isSearch ? 'equals' : 'starts with';
        message = { text: `"${v.w}" ${ctx.cond ? how : `does not ${isSearch ? 'equal' : 'start with'}`} "${isSearch ? v.word : v.prefix}"`, tone: ctx.cond ? 'success' : 'info' };
      }
    }
    return visual(ctx, [classCalls(ctx), a, classResults(ctx)], message);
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
  functionName: 'Trie',
  code: `class Trie {
    constructor() {
        this.root = { children: new Map(), end: false };
    }

    insert(word) {
        let node = this.root;
        for (const ch of word) {
            if (!node.children.has(ch)) {
                node.children.set(ch, { children: new Map(), end: false });
            }
            node = node.children.get(ch);
        }
        node.end = true;
    }

    search(word) {
        let node = this.root;
        for (const ch of word) {
            if (!node.children.has(ch)) {
                return false;
            }
            node = node.children.get(ch);
        }
        return node.end;
    }

    startsWith(prefix) {
        let node = this.root;
        for (const ch of prefix) {
            if (!node.children.has(ch)) {
                return false;
            }
            node = node.children.get(ch);
        }
        return true;
    }
}`,
  python: {
    functionName: 'Trie',
    code: `class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.end = True

    def search(self, word: str) -> bool:
        node = self.root
        for ch in word:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return node.end

    def startsWith(self, prefix: str) -> bool:
        node = self.root
        for ch in prefix:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return True


class TrieNode:
    def __init__(self):
        self.children = {}
        self.end = False`,
    lines: [1, 2, 3, 0, 6, 7, 8, 9, 10, 12, 14, 0, 17, 18, 19, 20, 21, 23, 25, 0, 28, 29, 30, 31, 32, 34, 36, 0, 0, 0, 0, 0, 0],
    vars: { self: 'this' },
    watch: ['word', 'prefix', 'ch', 'node.end', 'list(self.root.children)'],
    iterationColumns: ['word', 'prefix', 'list(self.root.children)'],
  },
  watch: ['word', 'prefix', 'ch', 'node.end', '[...this.root.children.keys()]'],
  iterationColumns: ['word', 'prefix', '[...this.root.children.keys()]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTrie('trie', 'trie (green: a word ends here)', field(ctx, 'root'));
    t.point('node', v.node, 'blue');
    if (v.node) t.paint(v.node, 'active');
    const text = v.word ?? v.prefix;
    let message: Visual['message'];
    if ((ctx.line === 20 || ctx.line === 31) && ctx.kind === 'test' && ctx.cond) message = { text: `No "${v.ch}" here: "${text}" is not in the trie`, tone: 'warning' };
    if (ctx.kind === 'line') {
      if (ctx.line === 10) message = { text: `Add a node for "${v.ch}"`, tone: 'info' };
      if (ctx.line === 21 || ctx.line === 32) message = { text: `"${text}" is not in the trie`, tone: 'warning' };
      if (ctx.line === 25) {
        const node = v.node as Record<string, Value>;
        message = node.end ? { text: `"${text}" ends here: found`, tone: 'success' } : { text: `"${text}" is only a prefix here, not a word`, tone: 'warning' };
      }
    }
    return visual(ctx, [t.g, classCalls(ctx), classResults(ctx)], message);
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
    'startsWith(prefix) returns true if any inserted word starts with prefix.' +
    ' Each test case is a list of calls (ops) with their arguments (args). The result shows what each call returned, or null.',
  solutions: [list, trie],
});
