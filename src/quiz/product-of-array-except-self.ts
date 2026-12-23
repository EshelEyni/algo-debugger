import type { QuizQuestion } from '../types/quiz';

export const productOfArrayExceptSelf: QuizQuestion[] = [
  {
    question: 'What does `prefix[i]` hold?',
    difficulty: 'Easy',
    answers: [
      'The product of all numbers up to and including i',
      'The product of all numbers after index i',
      'The sum of all numbers before index i',
      'The product of all numbers before index i',
    ],
    correct: 3,
    explanation:
      'The code uses `prefix[i - 1] * nums[i - 1]`, so `nums[i]` itself is left out. For `[1, 2, 4, 6]` the prefix array is `[1, 1, 2, 8]`.',
    solution: 'Prefix and suffix',
  },
  {
    question: 'Why do the running products start at 1 and not at 0?',
    difficulty: 'Easy',
    answers: [
      'Multiplying by 1 changes nothing',
      'The first number is always 1',
      '1 stands for the first index',
      'It makes the loops one step shorter',
    ],
    correct: 0,
    explanation:
      'Nothing stands to the left of the first number. The product of no numbers is 1. If you start at 0, every later product is also 0.',
  },
  {
    question: 'Idea: multiply all numbers, then divide the total by `nums[i]`. When does this break?',
    difficulty: 'Medium',
    answers: [
      'When the array contains a 1',
      'When the array contains a 0',
      'When some numbers are negative',
      'When some numbers are repeated',
    ],
    correct: 1,
    explanation:
      'If `nums[i]` is 0, you divide by 0. The total is also 0, so it no longer tells you the product of the other numbers. Negative and repeated numbers divide without a problem. The follow-up also forbids division.',
  },
  {
    question: '`nums` has exactly one 0. What does the output look like?',
    difficulty: 'Medium',
    answers: [
      'It is 0 only at the index of the 0',
      'It is 0 at every index',
      'It is 0 everywhere except at the index of the 0',
      'It is 0 only at the indexes after the 0',
    ],
    correct: 2,
    explanation:
      'Every other index has the 0 in its product, so its result is 0. Only the index of the 0 leaves it out. For `[-1, 0, 1, 2, 3]` the output is `[0, -6, 0, 0, 0]`.',
  },
  {
    question: 'How can one variable replace the whole `prefix` array?',
    difficulty: 'Medium',
    answers: [
      'The products are the same at every index',
      'Each step needs only the product just before it',
      'The variable holds the final product of all numbers',
      'The second loop computes the left products again',
    ],
    correct: 1,
    explanation:
      'To get the next left product, you need only the last one and one number. So `prefix` is written into `res[i]` and then updated. The old products are not needed again, except in `res`, where they are already stored.',
    solution: 'Output array only',
  },
  {
    question:
      'In the first loop you swap the two lines: first `prefix *= nums[i]`, then `res[i] = prefix`. What does the function return for `[1, 2, 4, 6]`?',
    difficulty: 'Hard',
    answers: ['`[1, 2, 8, 48]`', '`[48, 24, 12, 8]`', '`[24, 12, 8, 1]`', '`[48, 48, 48, 48]`'],
    correct: 3,
    explanation:
      'Now `res[i]` includes `nums[i]`. The second loop multiplies it by everything to the right. So every index gets the product of the whole array, 1 · 2 · 4 · 6 = 48. The order of the lines is what leaves `nums[i]` out.',
    solution: 'Output array only',
  },
  {
    question: 'Can you do the work of both passes in a single loop, still with O(1) extra space?',
    difficulty: 'Hard',
    answers: [
      'Yes: each step updates `res[i]` and `res[n - 1 - i]`',
      'Yes: but only if no number in the array is 0',
      'No: the right pass needs the finished left pass',
      'No: you must store the suffix products first',
    ],
    correct: 0,
    explanation:
      'Start `res` with all 1s. In each step, multiply `res[i]` by `prefix`, and multiply `res[n - 1 - i]` by `suffix`. Then update both variables. Multiplication works in any order, so neither side has to wait. The time is still O(n).',
    solution: 'Output array only',
  },
];
