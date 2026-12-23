import type { QuizQuestion } from '../types/quiz';

export const minCostClimbingStairs: QuizQuestion[] = [
  {
    question: 'Why are `dp[0]` and `dp[1]` both 0?',
    difficulty: 'Easy',
    answers: [
      'They are placeholders that the loop overwrites',
      'The first two values in `cost` are always 0',
      'You must skip the first two steps',
      'You may start on either step without paying first',
    ],
    correct: 3,
    explanation:
      '`dp[i]` is the cost to stand on step i. You may start at index 0 or 1, so standing there is free. You pay `cost[i]` only when you leave the step.',
    solution: 'DP array',
  },
  {
    question: 'Why does `dp` have `n + 1` entries and not `n`?',
    difficulty: 'Easy',
    answers: [
      'The last step can be paid for twice',
      'Index 0 is never used',
      'The top is one place past the last step',
      'The loop needs an empty entry to stop',
    ],
    correct: 2,
    explanation: '`cost` has indexes 0 to n - 1. The top is position n, and it needs its own entry. That entry, `dp[n]`, is the answer.',
    solution: 'DP array',
  },
  {
    question: 'What does `b` hold when the loop ends?',
    difficulty: 'Easy',
    answers: [
      'The least cost to stand on the last step',
      'The total cost of all the steps',
      'The cost of the last step taken',
      'The least cost to reach the top',
    ],
    correct: 3,
    explanation:
      'In the last pass, `i` equals the length of `cost`, so `c` is the cost to reach the top. Then `b = c`. The cost to stand on the last step is in `a`.',
    solution: 'Two variables',
  },
  {
    question: 'A candidate returns the smaller of `dp[n - 1]` and `dp[n]`. What is wrong?',
    difficulty: 'Medium',
    answers: [
      '`dp[n - 1]` is not filled in by the loop',
      '`dp[n - 1]` leaves out the price of the last move',
      '`dp[n - 1]` counts the last step twice',
      '`dp[n - 1]` can be larger than `dp[n]`',
    ],
    correct: 1,
    explanation:
      '`dp[n - 1]` is the cost to stand on the last step, not at the top. You must still pay `cost[n - 1]` to leave it. For `cost = [1, 2, 3]`, this code returns 1, but the answer is 2.',
    solution: 'DP array',
  },
  {
    question: 'A greedy plan always goes to the cheaper of the next two steps. Why can it fail?',
    difficulty: 'Medium',
    answers: [
      'A cheap step now can lead to an extra payment later',
      'It may move past the top and miss it',
      'It cannot choose when both costs are equal',
      'It needs the costs to be sorted first',
    ],
    correct: 0,
    explanation:
      'Take `cost = [1, 2, 3]`. The greedy plan starts on the 1, then must also pay the 2. The total is 3. Starting on the 2 and jumping to the top costs only 2.',
  },
  {
    question: 'What do both solutions return for `cost = [10]`?',
    difficulty: 'Hard',
    answers: [
      '10, because `dp[1]` is set to `cost[0]`',
      'An error, because the loop reads `cost[1]`',
      '0, because you can start at index 1, which is the top',
      '10, because the only step must be paid for',
    ],
    correct: 2,
    explanation:
      'The top is index 1 here, and you may start at index 1. The loop starts at i = 2, so it never runs. The code returns the starting value, 0.',
  },
  {
    question: 'Follow-up: return the steps you pay for, not only the cost. What is a correct plan?',
    difficulty: 'Hard',
    answers: [
      'Take the cheaper step from each pair, going from left to right',
      'Keep the `dp` array, then trace the choices back from `dp[n]`',
      'Sort the steps by cost, then take them until you reach the top',
      'Keep only `a` and `b`, then trace the choices back from `b`',
    ],
    correct: 1,
    explanation:
      'At each step, check which of the two sums gave `dp[i]`, and move to that earlier step. This needs the old values. The two variables version has already thrown them away.',
  },
];
