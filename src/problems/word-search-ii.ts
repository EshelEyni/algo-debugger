import type { GridVisual, SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, gridView, lift, mark, markCell, pointCell, pointer, visual } from './draw';
import { drawTrie } from './trees';

/*
 * Word Search II (NeetCode 150 · Tries)
 * Find every word that can be traced on the board through side-by-side cells, using each cell at most once per word.
 *
 * Two solutions:
 * - Search each word: for every word, try a depth-first search from every cell (like Word Search)
 * - Trie of words:    put all words in a trie; one search from each cell follows the trie and finds every word at once
 *
 * Searches use an explicit stack of [row, col, …, path], where path lists the cells used so far (as r * cols + c).
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const BOARD = [
  ['a', 'b', 'c', 'd'],
  ['s', 'a', 'a', 't'],
  ['a', 'c', 'k', 'e'],
  ['a', 'c', 'd', 'n'],
];
const WORDS = ['bat', 'cat', 'back', 'backend', 'stack'];

/** Python keeps the path as (row, column) pairs. board() expects cell numbers: row * cols + column. */
function cellNumbers(v: Record<string, Value>): Record<string, Value> {
  if (!v.path) return v;
  const cols = (v.board as Value[][])[0].length;
  return { ...v, path: (v.path as number[][]).map(([r, c]) => r * cols + c) };
}

/** The board with the current path (yellow), the cell being checked, and the scan cell. */
function board(ctx: StepContext): GridVisual {
  const v = ctx.vars;
  const cols = (v.board as Value[][])[0].length;
  const g = gridView('board-cells', v.board as Value[][], { label: 'board' });
  for (const p of (v.path as number[] | undefined) ?? []) markCell(g, Math.floor(p / cols), p % cols, 'compare');
  const i = v.i as number | undefined;
  const j = v.j as number | undefined;
  if (i !== undefined && j !== undefined) {
    pointCell(g, 'i,j', i, j, 'blue');
    if (i >= 0 && j >= 0 && i < (v.board as Value[][]).length && j < cols) g.lifted = [{ r: i, c: j }];
  }
  pointCell(g, 'start', v.r as number | undefined, v.c as number | undefined, 'purple');
  return g;
}

// ════════════════════════════ Solution 1: Search each word ════════════════════════════
const eachWord: SolutionSource = {
  name: 'Search each word',
  approach:
    'For each word, try every cell as its first letter. From there, a depth-first search with a stack of [i, j, k, path] tries to match ' +
    'word[k] at cell (i, j), never reusing a cell on the path. Matching the last letter means the word is on the board. ' +
    'Every word repeats the whole board search, so many words make this slow.',
  complexity: { time: 'O(w · m · n · 4^L)', space: 'O(L) per stack item' },
  functionName: 'findWords',
  code: `function findWords(board, words) {
    const rows = board.length;
    const cols = board[0].length;
    const res = [];
    for (const word of words) {
        let found = false;
        for (let r = 0; r < rows && !found; r++) {
            for (let c = 0; c < cols && !found; c++) {
                const stack = [[r, c, 0, []]];
                while (stack.length > 0 && !found) {
                    const [i, j, k, path] = stack.pop();
                    if (i < 0 || j < 0 || i >= rows || j >= cols || board[i][j] !== word[k] || path.includes(i * cols + j)) {
                        continue;
                    }
                    if (k === word.length - 1) {
                        found = true;
                        break;
                    }
                    const next = [...path, i * cols + j];
                    stack.push([i + 1, j, k + 1, next], [i - 1, j, k + 1, next], [i, j + 1, k + 1, next], [i, j - 1, k + 1, next]);
                }
            }
        }
        if (found) {
            res.push(word);
        }
    }
    return res;
}`,
  python: {
    functionName: 'find_words',
    code: `from itertools import product


def find_words(board: list[list[str]], words: list[str]) -> list[str]:
    rows, cols = len(board), len(board[0])
    res = []
    for word in words:
        found = False
        for r, c in product(range(rows), range(cols)):
            stack = [(r, c, 0, [])]
            while stack:
                i, j, k, path = stack.pop()
                if (
                    not (0 <= i < rows and 0 <= j < cols)
                    or board[i][j] != word[k]
                    or (i, j) in path
                ):
                    continue
                if k == len(word) - 1:
                    found = True
                    break
                new_path = path + [(i, j)]
                stack += [
                    (i + 1, j, k + 1, new_path),
                    (i - 1, j, k + 1, new_path),
                    (i, j + 1, k + 1, new_path),
                    (i, j - 1, k + 1, new_path),
                ]
            if found:
                break
        if found:
            res.append(word)
    return res`,
    lines: [0, 0, 0, 1, 2, 4, 5, 6, 8, 9, 10, 11, 12, 12, 12, 12, 12, 13, 15, 16, 17, 19, 20, 20, 20, 20, 20, 20, 8, 8, 24, 25, 28],
    vars: { new_path: 'next' },
    convert: cellNumbers,
    watch: ['word', 'k', 'word[k] if k < len(word) else None', 'path'],
    iterationColumns: ['word', 'found', 'res'],
    approach:
      'For each word, try every cell as its first letter. product() gives every (r, c) in one loop, so one break leaves it. ' +
      'From there, a depth-first search with a stack of (i, j, k, path) tries to match word[k] at cell (i, j), never reusing a cell on the path. ' +
      'path is a list of (row, column) pairs. Matching the last letter means the word is on the board. ' +
      'Every word repeats the whole board search, so many words make this slow.',
  },
  watch: ['word', 'k', 'word[k]', 'path'],
  iterationColumns: ['word', 'found', 'res'],
  cases: [
    { name: 'Example 1', args: [BOARD, WORDS], expected: ['cat', 'back', 'backend'] },
    { name: 'Example 2', args: [[['x', 'o'], ['x', 'o']], ['xoxo']], expected: [] },
  ],
  visualize(ctx) {
    const v = ctx.vars;
    const g = board(ctx);
    const word = v.word as string | undefined;
    let w: ReturnType<typeof array> | undefined;
    if (word !== undefined) {
      w = array('word-letters', word.split(''), `word "${word}"`);
      const k = v.k as number | undefined;
      if (k !== undefined) {
        mark(w, Array.from({ length: k }, (_, x) => [x, 'match'] as [number, 'match']));
        pointer(w, 'k', k, 'blue');
        lift(w, k);
      }
    }
    let message: Visual['message'];
    if (ctx.line === 16) {
      message = { text: `All of "${word}" is on the board`, tone: 'success' };
      markCell(g, v.i as number, v.j as number, 'match');
    }
    const res = v.res as Value[] | undefined;
    return visual(ctx, [g, w, res ? array('res', res) : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Trie of words ════════════════════════════
const trieSearch: SolutionSource = {
  name: 'Trie of words',
  approach:
    'Put all words in a trie; the node where a word ends keeps the word. Then search from every cell once, with a stack of ' +
    '[i, j, parent, path]: the cell\'s letter must be a child of parent in the trie, else that path can not start any word, so stop. ' +
    'A child with a word means that word is on the board: add it, and clear it so it is not added twice. ' +
    'All words share one search, and the trie cuts dead paths early.',
  complexity: { time: 'O(m · n · 4^L)', space: 'O(total letters)' },
  functionName: 'findWords',
  code: `function findWords(board, words) {
    const root = { children: new Map(), word: null };
    for (const w of words) {
        let node = root;
        for (const ch of w) {
            if (!node.children.has(ch)) {
                node.children.set(ch, { children: new Map(), word: null });
            }
            node = node.children.get(ch);
        }
        node.word = w;
    }
    const rows = board.length;
    const cols = board[0].length;
    const res = [];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const stack = [[r, c, root, []]];
            while (stack.length > 0) {
                const [i, j, parent, path] = stack.pop();
                if (i < 0 || j < 0 || i >= rows || j >= cols || path.includes(i * cols + j)) {
                    continue;
                }
                const node = parent.children.get(board[i][j]);
                if (node === undefined) {
                    continue;
                }
                if (node.word !== null) {
                    res.push(node.word);
                    node.word = null;
                }
                const next = [...path, i * cols + j];
                stack.push([i + 1, j, node, next], [i - 1, j, node, next], [i, j + 1, node, next], [i, j - 1, node, next]);
            }
        }
    }
    return res;
}`,
  python: {
    functionName: 'find_words',
    code: `def find_words(board: list[list[str]], words: list[str]) -> list[str]:
    root = TrieNode()
    for w in words:
        node = root
        for ch in w:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.word = w
    rows, cols = len(board), len(board[0])
    res = []
    for r in range(rows):
        for c in range(cols):
            stack = [(r, c, root, [])]
            while stack:
                i, j, parent, path = stack.pop()
                if not (0 <= i < rows and 0 <= j < cols) or (i, j) in path:
                    continue
                node = parent.children.get(board[i][j])
                if node is None:
                    continue
                if node.word:
                    res.append(node.word)
                    node.word = None
                new_path = path + [(i, j)]
                stack += [
                    (i + 1, j, node, new_path),
                    (i - 1, j, node, new_path),
                    (i, j + 1, node, new_path),
                    (i, j - 1, node, new_path),
                ]
    return res


class TrieNode:
    def __init__(self):
        self.children = {}
        self.word = None`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 11, 13, 15, 16, 17, 18, 19, 20, 21, 22, 24, 25, 26, 28, 29, 30, 32, 33, 33, 33, 33, 33, 33, 37, 0, 0, 0, 0, 0, 0],
    vars: { new_path: 'next' },
    convert: cellNumbers,
    watch: ['board[i][j] if 0 <= i < rows and 0 <= j < cols else None', 'path', 'res'],
    iterationColumns: ['w', 'r', 'c', 'res'],
    approach:
      'Put all words in a trie; the node where a word ends keeps the word. Then search from every cell once, with a stack of ' +
      '(i, j, parent, path), where path is a list of (row, column) pairs. The cell\'s letter must be a child of parent in the trie. ' +
      'children.get(letter) gives None when it is not: that path can not start any word, so stop. ' +
      'A child with a word means that word is on the board: add it, and clear it so it is not added twice. ' +
      'All words share one search, and the trie cuts dead paths early.',
  },
  watch: ['board[i][j]', 'path', 'res'],
  iterationColumns: ['w', 'r', 'c', 'res'],
  cases: [
    { name: 'Example 1', args: [BOARD, WORDS], expected: ['back', 'backend', 'cat'] },
    { name: 'Example 2', args: [[['x', 'o'], ['x', 'o']], ['xoxo']], expected: [] },
  ],
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTrie('trie', 'trie (green: a word ends here)', v.root);
    if (v.rows === undefined) {
      t.paint(v.node, 'active').point('node', v.node, 'blue');
      return visual(ctx, [t.g, v.w !== undefined ? array('w-letters', (v.w as string).split(''), `w "${v.w}"`) : undefined]);
    }
    t.point('parent', v.parent, 'purple');
    if (v.node) t.paint(v.node, 'active').point('node', v.node, 'blue');
    const g = board(ctx);
    let message: Visual['message'];
    if (ctx.line === 25 && ctx.kind === 'test' && ctx.cond) {
      message = { text: `No word continues with "${(v.board as Value[][])[v.i as number][v.j as number]}" here: stop this path`, tone: 'info' };
      markCell(g, v.i as number, v.j as number, 'mismatch');
    }
    if (ctx.line === 29) {
      message = { text: `Found "${(v.node as Record<string, Value>).word}"`, tone: 'success' };
      markCell(g, v.i as number, v.j as number, 'match');
    }
    const res = v.res as Value[] | undefined;
    return visual(ctx, [g, t.g, res ? array('res', res) : undefined], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const wordSearchII = defineProblem({
  id: 'word-search-ii',
  title: 'Word Search II',
  difficulty: 'Hard',
  category: 'Tries',
  url: 'https://neetcode.io/problems/search-for-word-ii',
  description:
    'You are given a 2D board of letters and a list of words. Return every word that can be formed on the board. ' +
    'A word is formed from letters in side-by-side cells (up, down, left, right), and a cell may be used only once in a word. ' +
    'You may return the words in any order.',
  solutions: [eachWord, trieSearch],
});
