import type { SolutionSource } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, upTo, visual } from './draw';

/*
 * Valid Palindrome (NeetCode 150 · Two Pointers)
 * Two solutions:
 * - Reverse:      build a clean lowercase copy, reverse it, and compare (O(n) extra space)
 * - Two pointers: compare from both ends and skip non-letters on the way (O(1) extra space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['Was it a car or a cat I saw?'], expected: true },
  { name: 'Example 2', args: ['tab a cat'], expected: false },
  { name: 'Only punctuation', args: ['.,'], expected: true },
];

const isAlnum = (c: string) => /[a-z0-9]/i.test(c);

// ════════════════════════════ Solution 1: Reverse ════════════════════════════
const reverse: SolutionSource = {
  name: 'Reverse',
  approach:
    'Keep only letters and digits, in lowercase: "Was it a car" → "wasitacar". ' +
    'A palindrome reads the same backwards, so compare the clean string with its reverse.',
  complexity: { time: 'O(n)', space: 'O(n) for the clean copy' },
  functionName: 'isPalindrome',
  code: `function isPalindrome(s) {
    let clean = '';
    for (const c of s) {
        if (/[a-z0-9]/i.test(c)) {
            clean += c.toLowerCase();
        }
    }
    const reversed = clean.split('').reverse().join('');
    return clean === reversed;
}`,
  python: {
    functionName: 'is_palindrome',
    approach:
      'Keep only letters and digits, in lowercase: "Was it a car" → "wasitacar". ' +
      'A palindrome reads the same backwards, so compare the clean copy with its reverse. ' +
      'A Python string cannot change, so collect the characters in a list. The slice [::-1] makes a reversed copy.',
    code: `def is_palindrome(s: str) -> bool:
    clean = []
    for c in s:
        if c.isalnum():
            clean.append(c.lower())
    backward = clean[::-1]
    return clean == backward`,
    lines: [1, 2, 3, 4, 5, 8, 9],
    vars: { backward: 'reversed' },
    // The drawing expects two strings.
    convert: (v) => ({
      ...v,
      ...(v.clean ? { clean: (v.clean as string[]).join('') } : {}),
      ...(v.reversed ? { reversed: (v.reversed as string[]).join('') } : {}),
    }),
    watch: ['c', 'clean', 'backward'],
    iterationColumns: ['c', 'clean'],
  },
  watch: ['c', 'clean', 'reversed'],
  iterationColumns: ['c', 'clean'],
  cases: CASES,
  visualize(ctx) {
    const s = ctx.vars.s as string;
    const a = array('s', s.split(''));
    if (ctx.loop?.line === 3) {
      const i = ctx.loop.index;
      pointer(a, 'c', i, 'blue');
      mark(a, upTo(Math.min(i, s.length), 'done'));
      mark(a, s.split('').flatMap((c, k) => (k < i && !isAlnum(c) ? [[k, 'dim'] as const] : [])));
      if (i < s.length) mark(a, [[i, isAlnum(s[i]) ? 'active' : 'dim']]);
      lift(a, i);
    }
    const clean = ctx.vars.clean as string | undefined;
    const reversed = ctx.vars.reversed as string | undefined;
    const c = clean !== undefined ? array('clean', clean.split('')) : undefined;
    const r = reversed !== undefined ? array('reversed', reversed.split('')) : undefined;
    let message;
    if (c && r && ctx.line === 9) {
      // Color each position: same letter in both, or not.
      const marks = clean!.split('').map((ch, k): [number, 'match' | 'mismatch'] => [k, ch === reversed![k] ? 'match' : 'mismatch']);
      mark(c, marks);
      mark(r, marks);
      message = { text: clean === reversed ? 'Same both ways' : 'Not the same backwards', tone: clean === reversed ? ('success' as const) : ('danger' as const) };
    }
    return visual(ctx, [a, c, r], message);
  },
};

// ════════════════════════════ Solution 2: Two pointers ════════════════════════════
const twoPointers: SolutionSource = {
  name: 'Two pointers',
  approach:
    'Put l at the start and r at the end. Move l right past anything that is not a letter or digit, and r left the same way. ' +
    'Compare s[l] and s[r] in lowercase. If they differ, it is not a palindrome. If they match, move both inward. ' +
    'No copy of the string is needed.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'isPalindrome',
  code: `function isPalindrome(s) {
    let l = 0;
    let r = s.length - 1;
    while (l < r) {
        while (l < r && !isAlnum(s[l])) {
            l++;
        }
        while (l < r && !isAlnum(s[r])) {
            r--;
        }
        if (s[l].toLowerCase() !== s[r].toLowerCase()) {
            return false;
        }
        l++;
        r--;
    }
    return true;
}

function isAlnum(c) {
    return /[a-z0-9]/i.test(c);
}`,
  python: {
    functionName: 'is_palindrome',
    approach:
      'Put l at the start and r at the end. Move l right past anything that is not a letter or digit, and r left the same way. ' +
      'Compare s[l] and s[r] in lowercase. If they differ, it is not a palindrome. If they match, move both inward. ' +
      'No copy of the string is needed. isalnum() is built in: it says if a character is a letter or digit.',
    code: `def is_palindrome(s: str) -> bool:
    l = 0
    r = len(s) - 1
    while l < r:
        while l < r and not s[l].isalnum():
            l += 1
        while l < r and not s[r].isalnum():
            r -= 1
        if s[l].lower() != s[r].lower():
            return False
        l += 1
        r -= 1
    return True`,
    lines: [1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 14, 15, 17],
    watch: ['s[l] if l < len(s) else None', 's[r] if r >= 0 else None', 'l < r'],
    iterationColumns: ['l', 'r', 's[l]', 's[r]'],
  },
  watch: ['s[l]', 's[r]', 'l < r'],
  iterationColumns: ['l', 'r', 's[l]', 's[r]'],
  cases: CASES,
  visualize(ctx) {
    const s = ctx.vars.s as string;
    const l = ctx.vars.l as number | undefined;
    const r = ctx.vars.r as number | undefined;
    const a = array('s', s.split(''));
    mark(a, s.split('').flatMap((c, k) => (isAlnum(c) ? [] : [[k, 'dim'] as const])));
    pointer(a, 'l', l, 'blue');
    pointer(a, 'r', r, 'orange');
    let message;
    if (l !== undefined && r !== undefined) {
      mark(a, [...range(0, l, 'done'), ...range(r + 1, s.length, 'done')]);
      if (ctx.line === 11 && ctx.kind === 'test') {
        const state = ctx.cond ? 'mismatch' : 'match';
        mark(a, [
          [l, state],
          [r, state],
        ]);
        lift(a, l, r);
        message = ctx.cond
          ? { text: `"${s[l]}" ≠ "${s[r]}"`, tone: 'danger' as const }
          : { text: `"${s[l]}" = "${s[r]}"`, tone: 'info' as const };
      } else if (ctx.line === 6 || ctx.line === 9) {
        lift(a, ctx.line === 6 ? l : r);
      }
    }
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const validPalindrome = defineProblem({
  id: 'valid-palindrome',
  title: 'Valid Palindrome',
  difficulty: 'Easy',
  category: 'Two Pointers',
  url: 'https://neetcode.io/problems/is-palindrome',
  description:
    'Given a string s, return true if it is a palindrome, otherwise return false. A palindrome reads the same forward and backward. ' +
    'It is case-insensitive and ignores all characters that are not letters or digits. s holds only ASCII characters.',
  solutions: [reverse, twoPointers],
});
