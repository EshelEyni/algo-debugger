import type { QuizQuestion } from '../types/quiz';

export const singleNumber: QuizQuestion[] = [
  {
    question: 'What does the set hold in the middle of the loop?',
    difficulty: 'Easy',
    answers: [
      'All the different numbers seen so far',
      'The numbers seen exactly twice so far',
      'The numbers seen exactly once so far',
      'The numbers that are still to come',
    ],
    correct: 2,
    explanation:
      'The first time, a number goes in. The second time, it goes out. At the end only the single number is left. A set of all different numbers would not tell us which one is single.',
    solution: 'Seen set',
  },
  {
    question: 'What does "XOR" gain over "Seen set"?',
    difficulty: 'Easy',
    answers: [
      'It takes O(log n) time, not O(n)',
      'It uses O(1) extra space, not O(n)',
      'It takes O(n) time, not O(n²)',
      'It reads only half of the numbers',
    ],
    correct: 1,
    explanation:
      'Both solutions read each number once, so both take O(n) time. The set can hold about n/2 numbers. XOR needs only one variable.',
  },
  {
    question: 'The two copies of a number may be far apart, as in `[3, 2, 3]`. Why do they still cancel?',
    difficulty: 'Medium',
    answers: [
      'XOR remembers the last number it saw',
      'The code compares each number with all others',
      'The numbers between them become 0 first',
      'The order of XOR operations does not matter',
    ],
    correct: 3,
    explanation:
      '3 ^ 2 ^ 3 is the same as 3 ^ 3 ^ 2. The two 3s give 0, and 0 ^ 2 = 2. So we may think of the pairs as if they were side by side.',
    solution: 'XOR',
  },
  {
    question: 'You start with `res = 1` by mistake. What does `[3, 2, 3]` return?',
    difficulty: 'Medium',
    answers: ['1', '2', '0', '3'],
    correct: 3,
    explanation:
      'The pairs still cancel, so the result is 1 ^ 2 = 3. Starting at 0 is right because `0 ^ x = x`. Any other start value stays mixed into the answer.',
    solution: 'XOR',
  },
  {
    question: 'Another idea: compute `2 * sum(different numbers) - sum(nums)`. Why does it miss the goal of the problem?',
    difficulty: 'Medium',
    answers: [
      'It needs sorting, so the time is O(n log n)',
      'It needs a set, so the space is O(n)',
      'It fails when the single number is negative',
      'It gives twice the single number',
    ],
    correct: 1,
    explanation:
      'To add each different number once, we must remember which ones we already saw. That takes O(n) space. The formula itself is right: for `[3, 2, 3]` it gives 2 · 5 - 8 = 2.',
  },
  {
    question: 'Follow-up: every other number now appears three times. Why does plain XOR fail?',
    difficulty: 'Hard',
    answers: [
      'Three copies of x leave x, not 0',
      'XOR works on only two numbers at a time',
      'Three copies of x always leave 0',
      'The result now depends on the order',
    ],
    correct: 0,
    explanation:
      '`x ^ x ^ x` is x, so nothing cancels fully. One fix is to count the 1s at each bit position and take each count modulo 3. What remains is the single number.',
  },
  {
    question: 'Follow-up: two different numbers now appear once, and all others appear twice. You XOR everything. What helps you separate the two?',
    difficulty: 'Hard',
    answers: ['The lowest bit of the result', 'Half of the result', 'A bit that is 1 in the result', 'A bit that is 0 in the result'],
    correct: 2,
    explanation:
      'The result is a ^ b. A 1 bit there means that a and b differ at that bit. Split all the numbers into two groups by this bit. Each group has one single number, and XOR finds it. The lowest bit may be 0, and then it does not separate them.',
  },
];
