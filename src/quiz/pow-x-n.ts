import type { QuizQuestion } from '../types/quiz';

export const powXN: QuizQuestion[] = [
  {
    question: 'n is 1,000,000. About how many loop rounds does each solution need?',
    difficulty: 'Easy',
    answers: ['1,000,000 and 1,000', '1,000,000 and 500,000', '1,000,000 and 20', '500,000 and 20'],
    correct: 2,
    explanation:
      '"Multiply n times" does one round per multiplication. "Fast power" halves n each round, and 2^20 is about 1,000,000. So 20 rounds are enough.',
  },
  {
    question: 'n is -3. What does the code do?',
    difficulty: 'Easy',
    answers: [
      'It multiplies three times, then returns `1 / result`',
      'It divides 1 by x once, then multiplies twice',
      'It multiplies three times, then returns `-result`',
      'It runs no rounds, because n is below 0',
    ],
    correct: 0,
    explanation:
      'The loop uses the absolute value of n, so it computes x³. A negative power means one divided by the positive power. For x = 2 this gives 1 / 8 = 0.125.',
    solution: 'Multiply n times',
  },
  {
    question: 'n is 13. Which powers of x are multiplied into `result`?',
    difficulty: 'Medium',
    answers: ['x, x² and x⁸', 'x², x⁴ and x⁸', 'x⁵ and x⁸', 'x, x⁴ and x⁸'],
    correct: 3,
    explanation: '13 is 1101 in binary, which is 8 + 4 + 1. The bit for 2 is 0, so the code skips x². Together, x · x⁴ · x⁸ = x^13.',
    solution: 'Fast power',
  },
  {
    question: 'Why does the code square `base` even in a round where the bit of n is 0?',
    difficulty: 'Medium',
    answers: [
      'The skipped power is added in the last round',
      'The next bit stands for a power twice as large',
      '`result` must change in every round',
      'Squaring makes the bit of n become 1',
    ],
    correct: 1,
    explanation:
      'Each bit of n stands for a fixed power: x, x², x⁴, x⁸. `base` must move to the next power every round. The bit decides only whether we use it.',
    solution: 'Fast power',
  },
  {
    question: 'You delete the whole `if` block that handles `n < 0`. What does the function return for x = 2, n = -3?',
    difficulty: 'Medium',
    answers: ['1', '0.125', '8', 'It never returns'],
    correct: 0,
    explanation: 'The loop condition is `n > 0`. It is false at once, so no round runs. `result` still has its start value, 1.',
    solution: 'Fast power',
  },
  {
    question: 'You port "Fast power" to a language with 32-bit signed integers. Which n makes the line `n = -n` fail?',
    difficulty: 'Hard',
    answers: [
      '-1, because `1 / x` is not an integer',
      '0, because it has no negative form',
      '-2^31, because 2^31 does not fit',
      '2^31 - 1, because it is the largest value',
    ],
    correct: 2,
    explanation:
      'The 32-bit range goes from -2^31 to 2^31 - 1. So the smallest number has no positive partner, and `-n` overflows. A common fix is to store n in a 64-bit integer first.',
  },
  {
    question: 'A recursive version returns `pow(x, half) * pow(x, half)` for an even n, where `half` is n / 2. What is its time?',
    difficulty: 'Hard',
    answers: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
    correct: 1,
    explanation:
      'Each call starts two calls of half the size. The number of calls doubles at each level: 1, 2, 4, up to about n. Compute `pow(x, half)` once and square the saved result. Then there is one call per level, and the time is O(log n).',
  },
];
