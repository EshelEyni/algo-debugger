import type { QuizQuestion } from '../types/quiz';

export const countingBits: QuizQuestion[] = [
  {
    question: 'What does `i >> 1` do to the binary form of i?',
    difficulty: 'Easy',
    answers: ['It drops the first bit', 'It drops the last bit', 'It clears the lowest 1 bit', 'It adds a 0 at the end'],
    correct: 1,
    explanation:
      '13 is 1101, and 13 >> 1 is 110, which is 6. All the other bits stay, just one place to the right. The code then adds the dropped bit back with `i & 1`.',
    solution: 'DP',
  },
  {
    question: 'Why is `res[i >> 1]` always ready when the loop reaches i?',
    difficulty: 'Easy',
    answers: [
      '`i >> 1` is smaller than i',
      '`i >> 1` is always even',
      '`i >> 1` is always a power of two',
      'The array was sorted before the loop',
    ],
    correct: 0,
    explanation:
      'The loop goes up from 1 to n. For i of at least 1, `i >> 1` is a smaller index. So its value was filled in an earlier round, or it is `res[0]`.',
    solution: 'DP',
  },
  {
    question: 'The loop reaches i = 13. How does it compute `res[13]`?',
    difficulty: 'Medium',
    answers: ['`res[12] + 1`', '`res[6] + 0`', '`res[6] + 1`', '`res[7] + 1`'],
    correct: 2,
    explanation: '13 >> 1 is 6, and 13 is odd, so `13 & 1` is 1. 6 is 110 and has two 1 bits. So `res[13]` is 3, which fits 1101.',
    solution: 'DP',
  },
  {
    question: 'Why is the time of this solution O(n log n)?',
    difficulty: 'Medium',
    answers: [
      'The outer loop cuts n in half in every round',
      'Each number up to n has at most about log₂ n one bits',
      'The inner loop checks all smaller numbers',
      'The results are sorted before they are returned',
    ],
    correct: 1,
    explanation:
      'The inner loop does one round per 1 bit. A number up to n has about log₂ n bits, and on average about half of them are 1. With n + 1 numbers, this gives O(n log n).',
    solution: 'Count each',
  },
  {
    question: 'Why not simply compute `res[i]` as `res[i - 1] + 1`?',
    difficulty: 'Medium',
    answers: [
      '`res[i - 1]` is not ready yet when we need it',
      'Adding 1 to a number never changes its bit count',
      'This works only when i is a power of two',
      'Adding 1 to a number can turn many 1s into 0s',
    ],
    correct: 3,
    explanation:
      '7 is 111 and has three 1 bits. 8 is 1000 and has only one. Adding 1 carries through all the 1s at the end. The rule holds only when `i - 1` ends in 0.',
  },
  {
    question: 'Which other rule also gives an O(n) DP, for i ≥ 1?',
    difficulty: 'Hard',
    answers: [
      '`res[i] = res[i & (i - 1)] + (i & 1)`',
      '`res[i] = res[i >> 1] + 1`',
      '`res[i] = res[i - 1] + (i & 1)`',
      '`res[i] = res[i & (i - 1)] + 1`',
    ],
    correct: 3,
    explanation:
      '`i & (i - 1)` is i without its lowest 1 bit. It is smaller than i and has exactly one 1 bit less. So we always add 1. For i = 6: `res[4] + 1 = 2`.',
  },
  {
    question: 'You remove the parentheses: `res[i >> 1] + i & 1`. What goes wrong?',
    difficulty: 'Hard',
    answers: [
      '`&` runs before `+`, so each value is 1 too large',
      '`+` runs before `&`, so each value is only 0 or 1',
      '`+` runs before `>>`, so it reads the wrong index',
      'Nothing: the result is the same without them',
    ],
    correct: 1,
    explanation:
      'In JavaScript and Python, `+` binds tighter than `&`. So the code computes `(res[i >> 1] + i) & 1`, which is always 0 or 1. For i = 3 it gives (1 + 3) & 1 = 0, but the right answer is 2.',
    solution: 'DP',
  },
];
