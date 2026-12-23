import type { QuizQuestion } from '../types/quiz';

export const happyNumber: QuizQuestion[] = [
  {
    question: 'What does it mean when `n` is already in `seen`?',
    difficulty: 'Easy',
    answers: [
      'The number `n` is happy',
      'The digits of `n` add up to 1',
      'The next number will be 1',
      'The numbers are going around in a cycle',
    ],
    correct: 3,
    explanation:
      'Each number has exactly one next number. So if a number comes back, the same steps repeat forever. We have not met 1 so far, so we never will.',
    solution: 'Seen set',
  },
  {
    question: 'Why might you choose "Fast and slow" over "Seen set"?',
    difficulty: 'Easy',
    answers: [
      'It never computes a number twice',
      'It does not store the numbers it visits',
      'It needs no function for the digits',
      'It also works when there is no cycle',
    ],
    correct: 1,
    explanation:
      'It keeps only `slow` and `fast`, so its space is O(1). It does pay for this: `slow` computes again the numbers that `fast` already passed.',
  },
  {
    question: 'Why can the numbers in this process not grow forever?',
    difficulty: 'Medium',
    answers: [
      'A large number has a much smaller digit-square sum',
      'Each step removes one digit from the number',
      'Each new number is always smaller than the last',
      'The process always reaches 1 after enough steps',
    ],
    correct: 0,
    explanation:
      'Each digit adds at most 81. Even 9999999999, with ten digits, drops to 810. A small number can still go up, like 19 → 82. But no number of up to three digits can lead above 243. With a limited set of numbers, one must repeat.',
  },
  {
    question: 'Why does `fast` start at `next(n)` and not at `n`?',
    difficulty: 'Medium',
    answers: [
      '`fast` would never catch up with `slow`',
      '`fast` would be one step behind `slow`',
      'The loop would stop before its first round',
      'The loop would run forever on happy numbers',
    ],
    correct: 2,
    explanation:
      'The loop runs only while `slow !== fast`. If both start at `n`, they are equal at once. Then the function returns `false` for a happy number such as 100. (In Python, the function is called `next_number`.)',
    solution: 'Fast and slow',
  },
  {
    question: 'Inside the loop, you swap the two lines: first compute the next `n`, then add it to `seen`. What happens for n = 19?',
    difficulty: 'Medium',
    answers: ['It returns `true`, as before', 'It returns `false` after one round', 'It never stops', 'It returns `true` after one round'],
    correct: 1,
    explanation:
      'The new `n` is 82, and it goes straight into `seen`. The loop condition then finds 82 in `seen` and stops. 82 is not 1, so the result is `false`. But 19 is happy: 19 → 82 → 68 → 100 → 1.',
    solution: 'Seen set',
  },
  {
    question: '`fast` moves two steps at a time. Can it jump over 1 and miss it?',
    difficulty: 'Hard',
    answers: [
      'No, because `slow` would stop at 1 instead',
      'Yes, but `fast` finds 1 on its next lap',
      'No, because `fast` checks both of its steps',
      'No, because the number after 1 is again 1',
    ],
    correct: 3,
    explanation:
      '1² = 1, so 1 leads back to itself. If the first of the two steps lands on 1, the second step stays there. The loop condition then sees `fast` at 1. The code never checks the middle step, and it does not need to.',
    solution: 'Fast and slow',
  },
  {
    question: 'n has d digits. Why is the total time O(d), which is O(log n), and not O(d) times the number of steps?',
    difficulty: 'Hard',
    answers: [
      'The number of steps is always equal to d',
      'Each step cuts the number in half',
      'Finding a digit takes O(1 / d) time',
      'After the first step the numbers are short',
    ],
    correct: 3,
    explanation:
      'The first step reads all d digits. Its result is at most 81 · d, which has only about log d digits. After a few steps the numbers stay below a fixed limit, so the rest costs very little. The first step decides the total.',
  },
];
