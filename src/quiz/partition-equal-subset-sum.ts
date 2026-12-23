import type { QuizQuestion } from '../types/quiz';

export const partitionEqualSubsetSum: QuizQuestion[] = [
  {
    question: 'Why does the code return false when the total is odd?',
    difficulty: 'Easy',
    answers: [
      'An odd total means that the array has an odd length',
      'A `dp` array cannot have an odd number of entries',
      'An odd total means that all the numbers are odd',
      'Two equal whole sums always add up to an even total',
    ],
    correct: 3,
    explanation:
      'If each side adds up to S, the total is 2 · S, which is even. For `[1, 2, 3, 4, 5]` the total is 15, so no equal split exists.',
  },
  {
    question: 'Why is it enough to find one subset with the sum `total / 2`?',
    difficulty: 'Easy',
    answers: [
      'The other subset is always the same length',
      'The numbers left over always add up to 0',
      'The numbers left over then have the same sum',
      'There can be only one subset with that sum',
    ],
    correct: 2,
    explanation:
      'If one side has exactly half of the total, the rest is the other half. In `[1, 2, 3, 4]`, the subset 1 + 4 = 5 leaves 2 + 3 = 5.',
  },
  {
    question: 'What is in `sums` after the first two numbers of `[1, 2, 5]`?',
    difficulty: 'Medium',
    answers: ['`{0, 1, 2, 3, 4}`', '`{0, 1, 2, 3}`', '`{1, 2, 3}`', '`{0, 1, 3}`'],
    correct: 1,
    explanation:
      'After the 1, the set is `{0, 1}`. The 2 then adds 0 + 2 and 1 + 2, and the old sums stay. The 0 stands for the empty subset. A 4 would need the 2 twice.',
    solution: 'Set of sums',
  },
  {
    question: 'Why does `s` go from high to low in the inner loop?',
    difficulty: 'Medium',
    answers: [
      'So that each number is used at most once',
      'So that the loop can stop at `target`',
      'So that `dp[0]` is never read by the loop',
      'So that the largest sums are found first',
    ],
    correct: 0,
    explanation:
      '`dp[s]` reads the smaller entry `dp[s - x]`. Going down, that entry has not been changed by this `x` yet. Going up, it might already include `x`, so `x` could be used again.',
    solution: 'DP array',
  },
  {
    question: 'All the numbers are positive, and the largest one is greater than `target`. What do you know?',
    difficulty: 'Medium',
    answers: ['An equal split always exists', 'The largest number must stand alone', 'No equal split exists', 'The total must be odd'],
    correct: 2,
    explanation:
      'The side with that number already has more than half of the total. The other side can never match it. A standalone largest number works only when it equals `target`. So the code could return false early.',
  },
  {
    question: '`nums` has 10 numbers, each about a billion. Which solution handles this well?',
    difficulty: 'Hard',
    answers: [
      'The DP array, since the array has only 10 entries',
      'Neither, since both need an entry for each value up to `target`',
      'Both, since the time depends only on the length',
      'The set of sums, since there are at most 1,024 sums',
    ],
    correct: 3,
    explanation:
      'Ten numbers have at most 2¹⁰ = 1,024 subsets, so the set stays small. The DP array needs one entry for every value up to about 5 billion. O(n · target) depends on the size of the numbers, not only on how many there are.',
  },
  {
    question: 'Follow-up: split `nums` into three subsets with equal sums. Is it enough to find one subset with the sum `total / 3`?',
    difficulty: 'Hard',
    answers: [
      'Yes, if the total can be divided by 3',
      'No, the rest may not split into two equal parts',
      'No, a third of the total is never a whole number',
      'Yes, the rest always splits into two equal parts',
    ],
    correct: 1,
    explanation:
      'Take `[3, 1, 5]`, with a total of 9. The subset `[3]` works, but 1 and 5 cannot make two groups of 3. With two parts, the rest is one group, so its sum is fixed. With three parts, you must still divide the rest.',
  },
];
