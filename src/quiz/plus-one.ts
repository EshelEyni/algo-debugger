import type { QuizQuestion } from '../types/quiz';

export const plusOne: QuizQuestion[] = [
  {
    question: 'Why does `carry` start at 1?',
    difficulty: 'Easy',
    answers: [
      'The last digit always overflows',
      'It is the 1 that we must add',
      'The result always has one more digit',
      'A carry of 0 would end the loop',
    ],
    correct: 1,
    explanation:
      'Adding one means adding 1 at the last digit. Starting with `carry = 1` does this without a special case. The loop then treats every digit the same way.',
    solution: 'Full carry',
  },
  {
    question: 'Why can the code return as soon as it finds a digit below 9?',
    difficulty: 'Easy',
    answers: [
      'Adding 1 there gives no carry',
      'All digits to its left are 9',
      'All digits to its left are 0',
      'That digit must be the last one',
    ],
    correct: 0,
    explanation:
      'A digit from 0 to 8 becomes 1 to 9, so it is still one digit. Nothing moves to the left, and the digits there stay the same.',
    solution: 'Stop at a non-9',
  },
  {
    question: 'The loop ends without returning. What does `digits` hold at this moment?',
    difficulty: 'Medium',
    answers: ['Only nines', 'A 1 followed by zeros', 'Only zeros', 'The same digits as at the start'],
    correct: 2,
    explanation:
      'The loop gets past a digit only if it is 9, and it sets that digit to 0. So every digit was 9 and is now 0. A 1 in front completes the answer: `[9, 9]` gives `[1, 0, 0]`.',
    solution: 'Stop at a non-9',
  },
  {
    question: 'The input is `[1, 2, 3, 9]`. How many digits does each loop visit?',
    difficulty: 'Medium',
    answers: [
      'Full carry: 4, Stop at a non-9: 1',
      'Full carry: 4, Stop at a non-9: 2',
      'Full carry: 2, Stop at a non-9: 2',
      'Full carry: 4, Stop at a non-9: 4',
    ],
    correct: 1,
    explanation:
      '"Full carry" always goes through all the digits, even when the carry is 0. "Stop at a non-9" turns the 9 into 0, turns the 3 into 4, and returns.',
  },
  {
    question: 'In JavaScript, someone joins the digits into a `Number`, adds 1, and splits it again. Why is this risky?',
    difficulty: 'Medium',
    answers: [
      '`Number` cannot read digits from a string',
      'The leading zeros would change the value',
      'The time would grow from O(n) to O(n²)',
      'Large integers lose their exact last digits',
    ],
    correct: 3,
    explanation:
      'A JavaScript `Number` is exact only up to 2^53 - 1, about 16 digits. The array can be much longer, so the last digits could be wrong. The input has no leading zeros.',
  },
  {
    question: 'The caller still needs the original array after the call. Which solution is safe?',
    difficulty: 'Hard',
    answers: [
      'Only "Stop at a non-9", because it returns early',
      'Both, because neither one changes its input',
      'Only "Full carry", because it works on a copy',
      'Neither, because both write into `digits`',
    ],
    correct: 2,
    explanation:
      '"Full carry" copies `digits` into `res` first. "Stop at a non-9" writes into the input. For `[9, 9]` it returns a new array, but the original array is left as `[0, 0]`.',
  },
  {
    question: 'Follow-up: add any positive integer `k` instead of 1. You start with `carry = k`. What else must change?',
    difficulty: 'Hard',
    answers: [
      'A leftover carry may need to be split into digits',
      'The loop must run from the first digit to the last',
      'The loop must stop when the carry is below 10',
      '`sum % 10` must become `sum % k`',
    ],
    correct: 0,
    explanation:
      'For `[9]` and k = 125, the sum is 134. The digit becomes 4 and the carry is 13. Putting 13 in front as one item gives `[13, 4]`, which is wrong. We must keep taking off the last digit until the carry is 0.',
    solution: 'Full carry',
  },
];
