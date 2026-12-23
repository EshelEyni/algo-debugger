import type { QuizQuestion } from '../types/quiz';

export const longestIncreasingSubsequence: QuizQuestion[] = [
  {
    question: 'What does `dp[i]` mean in the DP array solution?',
    difficulty: 'Easy',
    answers: [
      'The best length of a subsequence that ends at `nums[i]`',
      'The best length of a subsequence that starts at `nums[i]`',
      'The best length found anywhere in the first `i` numbers',
      'The number of earlier values smaller than `nums[i]`',
    ],
    correct: 0,
    explanation:
      'The subsequence must end exactly at `nums[i]`. Then we know its last value, so we can tell if a later number can extend it.',
    solution: 'DP array',
  },
  {
    question: 'Why does every `dp` entry start at 1?',
    difficulty: 'Easy',
    answers: [
      'Each number is larger than at least one other',
      'The loop adds 1 to every entry at least once',
      'The first number is always part of the answer',
      'Each number alone is a subsequence of length 1',
    ],
    correct: 3,
    explanation:
      'Even if no earlier number is smaller, `nums[i]` can stand alone. In `[3, 2, 1]`, every entry stays 1, and the answer is 1.',
    solution: 'DP array',
  },
  {
    question: 'Why does the DP array solution return the largest entry and not the last one?',
    difficulty: 'Medium',
    answers: [
      'The last entry is not filled in when the loops end',
      'The last entry counts the last number twice',
      'The longest subsequence can end before the last number',
      'The entries are in order from largest to smallest',
    ],
    correct: 2,
    explanation:
      '`dp[i]` covers only subsequences that end at index `i`. In `[1, 2, 0]`, `dp` is `[1, 2, 1]`. The best one ends at the 2, not at the 0.',
    solution: 'DP array',
  },
  {
    question: 'What does `tails[k]` hold?',
    difficulty: 'Medium',
    answers: [
      'The largest last value of an increasing subsequence of length `k + 1`',
      'The length of the longest increasing subsequence that ends at index `k`',
      'The value at position `k` of the longest increasing subsequence',
      'The smallest last value of an increasing subsequence of length `k + 1`',
    ],
    correct: 3,
    explanation:
      'A smaller last value is better, because more later numbers can extend it. For the length 1, that is simply the smallest number so far.',
    solution: 'Tails',
  },
  {
    question: 'Why can the code use binary search on `tails`?',
    difficulty: 'Medium',
    answers: [
      '`tails` holds the numbers in input order',
      '`tails` is always in increasing order',
      '`nums` is sorted before the loop starts',
      '`tails` never holds more than two values',
    ],
    correct: 1,
    explanation:
      'A longer increasing subsequence must have a larger smallest end. So the values rise from left to right. Each search takes O(log n), and the total is O(n log n).',
    solution: 'Tails',
  },
  {
    question: 'After `nums = [3, 5, 1]`, `tails` is `[1, 5]`. What does this tell you?',
    difficulty: 'Hard',
    answers: [
      'The best length is 2, but `[1, 5]` is not a subsequence',
      'The code is wrong, because the 1 comes after the 5',
      'The best length is 2, and `[1, 5]` is that subsequence',
      'The best length is 1, because the 1 replaced the 3',
    ],
    correct: 0,
    explanation:
      'The 1 replaced the 3 as the smallest end for length 1. The 5 is still the smallest end for length 2, from the subsequence `[3, 5]`. So the length is right, but the values can come from different subsequences.',
    solution: 'Tails',
  },
  {
    question: 'Follow-up: the subsequence may now contain equal numbers, as in `[2, 2, 3]`. What changes in "Tails"?',
    difficulty: 'Hard',
    answers: [
      'Search for the first tail that is larger than `x`',
      'Skip `x` when it is already in `tails`',
      'Search for the first tail that is smaller than `x`',
      'Remove the equal numbers before the loop',
    ],
    correct: 0,
    explanation:
      'An equal tail can now be extended, so it must not be replaced. In JavaScript, the test becomes `tails[mid] <= x`. In Python, `bisect_right` does it. Then `[2, 2, 3]` gives 3 instead of 2.',
    solution: 'Tails',
  },
];
