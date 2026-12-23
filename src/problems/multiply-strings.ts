import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { array, lift, mark, pointer, visual } from './draw';

/*
 * Multiply Strings (NeetCode 150 · Math & Geometry)
 * Multiply two numbers given as strings, without turning them into numbers (they can be very long).
 *
 * Two solutions:
 * - Partial products: multiply num1 by each digit of num2, shift it, and add it to a running total (like on paper)
 * - Position array:   num1[i] · num2[j] always lands at position i + j + 1; add every product there, then carry (O(m · n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['3', '4'], expected: '12' },
  { name: 'Example 2', args: ['111', '222'], expected: '24642' },
  { name: 'With carries', args: ['123', '456'], expected: '56088' },
];

/** Both numbers' digits, with i and j. */
function digits(num1: string, num2: string, i: number | undefined, j: number | undefined) {
  const a = array('num1-digits', num1.split(''), 'num1');
  const b = array('num2-digits', num2.split(''), 'num2');
  if (i !== undefined && i >= 0 && i < num1.length) {
    pointer(a, 'i', i, 'blue');
    mark(a, [[i, 'active']]);
    lift(a, i);
  }
  if (j !== undefined && j >= 0 && j < num2.length) {
    pointer(b, 'j', j, 'orange');
    mark(b, [[j, 'active']]);
    lift(b, j);
  }
  return [a, b];
}

// ════════════════════════════ Solution 1: Partial products ════════════════════════════
const PARTIAL_CODE = `function multiply(num1, num2) {
    if (num1 === '0' || num2 === '0') {
        return '0';
    }
    let total = '0';
    for (let j = num2.length - 1; j >= 0; j--) {
        let row = '';
        let carry = 0;
        for (let i = num1.length - 1; i >= 0; i--) {
            const p = Number(num1[i]) * Number(num2[j]) + carry;
            row = String(p % 10) + row;
            carry = Math.floor(p / 10);
        }
        if (carry > 0) {
            row = String(carry) + row;
        }
        row += '0'.repeat(num2.length - 1 - j);
        total = addStrings(total, row);
    }
    return total;
}

function addStrings(a, b) {
    let i = a.length - 1;
    let j = b.length - 1;
    let carry = 0;
    let out = '';
    while (i >= 0 || j >= 0 || carry > 0) {
        const sum = (i >= 0 ? Number(a[i]) : 0) + (j >= 0 ? Number(b[j]) : 0) + carry;
        out = String(sum % 10) + out;
        carry = Math.floor(sum / 10);
        i--;
        j--;
    }
    return out;
}`;

const partial: SolutionSource = {
  name: 'Partial products',
  approach:
    'Like long multiplication on paper. For each digit of num2, from the right, multiply num1 by it digit by digit with a carry: that is row. ' +
    'Shift row left by adding zeros, one per place of the digit. Add it to total with string addition (addStrings).',
  complexity: { time: 'O(n · (m + n))', space: 'O(m + n)' },
  functionName: 'multiply',
  code: PARTIAL_CODE,
  python: {
    functionName: 'multiply',
    approach:
      'Like long multiplication on paper. For each digit of num2, from the right, multiply num1 by it digit by digit with a carry: that is row. ' +
      'Shift row left by adding zeros, one per place of the digit. Add it to total with string addition (add_strings). ' +
      'There, zip_longest pairs the digits from the right and uses "0" when one number is shorter. ' +
      'Python integers can be as long as you like, but the problem does not allow int(num1) * int(num2).',
    code: `from itertools import zip_longest


def multiply(num1: str, num2: str) -> str:
    if num1 == "0" or num2 == "0":
        return "0"
    total = "0"
    for j in reversed(range(len(num2))):
        row = ""
        carry = 0
        for i in reversed(range(len(num1))):
            p = int(num1[i]) * int(num2[j]) + carry
            row = str(p % 10) + row
            carry = p // 10
        if carry > 0:
            row = str(carry) + row
        row += "0" * (len(num2) - 1 - j)
        total = add_strings(total, row)
    return total


def add_strings(a: str, b: str) -> str:
    carry = 0
    out = []
    for x, y in zip_longest(reversed(a), reversed(b), fillvalue="0"):
        carry, digit = divmod(int(x) + int(y) + carry, 10)
        out.append(str(digit))
    if carry > 0:
        out.append(str(carry))
    return "".join(reversed(out))`,
    lines: [0, 0, 0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 17, 18, 20, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    watch: ['j', 'i', 'row', 'total'],
    iterationColumns: ['j', 'row', 'total'],
  },
  watch: ['j', 'i', 'row', 'total'],
  iterationColumns: ['j', 'row', 'total'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const num1 = v.num1 as string;
    const num2 = v.num2 as string;
    let message: Visual['message'];
    if (ctx.line === lineOf(PARTIAL_CODE, 'row = String(p % 10)')) message = { text: `${num1[v.i as number]} · ${num2[v.j as number]} + carry = ${v.p}: write ${(v.p as number) % 10}, carry ${Math.floor((v.p as number) / 10)}`, tone: 'info' };
    if (ctx.line === lineOf(PARTIAL_CODE, "row += '0'.repeat")) message = { text: `Shift the row by ${num2.length - 1 - (v.j as number)} place(s)`, tone: 'info' };
    if (ctx.line === lineOf(PARTIAL_CODE, 'total = addStrings')) message = { text: `${v.total} + ${v.row}`, tone: 'success' };
    const row = v.row as string | undefined;
    const total = v.total as string | undefined;
    return visual(ctx, [...digits(num1, num2, v.i as number | undefined, v.j as number | undefined), row ? array('row-digits', row.split(''), 'row') : undefined, total !== undefined ? array('total-digits', total.split(''), 'total') : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Position array ════════════════════════════
const POS_CODE = `function multiply(num1, num2) {
    const m = num1.length;
    const n = num2.length;
    const res = new Array(m + n).fill(0);
    for (let i = m - 1; i >= 0; i--) {
        for (let j = n - 1; j >= 0; j--) {
            const sum = Number(num1[i]) * Number(num2[j]) + res[i + j + 1];
            res[i + j + 1] = sum % 10;
            res[i + j] += Math.floor(sum / 10);
        }
    }
    let k = 0;
    while (k < res.length - 1 && res[k] === 0) {
        k++;
    }
    return res.slice(k).join('');
}`;

const positions: SolutionSource = {
  name: 'Position array',
  approach:
    'The product has at most m + n digits. num1[i] · num2[j] belongs at position i + j + 1 (counting from the left). ' +
    'Add it to what is there, keep the last digit, and add the carry to position i + j. At the end, skip leading zeros.',
  complexity: { time: 'O(m · n)', space: 'O(m + n)' },
  functionName: 'multiply',
  code: POS_CODE,
  python: {
    functionName: 'multiply',
    code: `def multiply(num1: str, num2: str) -> str:
    m, n = len(num1), len(num2)
    res = [0] * (m + n)
    for i in reversed(range(m)):
        for j in reversed(range(n)):
            total = int(num1[i]) * int(num2[j]) + res[i + j + 1]
            res[i + j + 1] = total % 10
            res[i + j] += total // 10
    k = 0
    while k < len(res) - 1 and res[k] == 0:
        k += 1
    return "".join(map(str, res[k:]))`,
    lines: [1, 2, 4, 5, 6, 7, 8, 9, 12, 13, 14, 16],
    vars: { total: 'sum' },
    watch: ['i', 'j', 'total', 'res'],
    iterationColumns: ['i', 'res'],
  },
  watch: ['i', 'j', 'sum', 'res'],
  iterationColumns: ['i', 'res'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const num1 = v.num1 as string;
    const num2 = v.num2 as string;
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    const res = v.res as number[] | undefined;
    let r;
    let message: Visual['message'];
    if (res) {
      r = array('res', res, 'res (the product\'s digits)');
      const inner = i !== undefined && j !== undefined && i >= 0 && j >= 0 && i < num1.length && j < num2.length;
      if (inner) {
        mark(r, [[i + j + 1, 'active'], [i + j, 'compare']]);
        lift(r, i + j + 1);
        pointer(r, 'i + j + 1', i + j + 1, 'blue');
      }
      if (ctx.line === lineOf(POS_CODE, 'res[i + j + 1] = sum % 10')) message = { text: `${num1[i!]} · ${num2[j!]} + ${res[i! + j! + 1]} = ${v.sum}: keep ${(v.sum as number) % 10}, carry ${Math.floor((v.sum as number) / 10)} left`, tone: 'info' };
      const k = v.k as number | undefined;
      if (k !== undefined) {
        pointer(r, 'k', k, 'green');
        mark(r, res.map((_, idx) => [idx, idx < k ? 'dim' : 'match'] as [number, 'dim' | 'match']));
      }
    }
    return visual(ctx, [...digits(num1, num2, i, j), r], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const multiplyStrings = defineProblem({
  id: 'multiply-strings',
  title: 'Multiply Strings',
  difficulty: 'Medium',
  category: 'Math & Geometry',
  url: 'https://neetcode.io/problems/multiply-strings',
  description:
    'You are given two non-negative integers num1 and num2 as strings. Return their product as a string. ' +
    'Do not convert the inputs to numbers directly or use a big-number library.',
  solutions: [partial, positions],
});
