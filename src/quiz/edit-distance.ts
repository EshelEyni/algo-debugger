import type { QuizQuestion } from '../types/quiz';

export const editDistance: QuizQuestion[] = [
  {
    question: 'Why is `dp[i][0]` equal to `i`?',
    difficulty: 'Easy',
    answers: [
      'Adding `i` letters is the cheapest way to build `word1`',
      'Removing all `i` letters is the cheapest way to reach an empty word',
      'Each of the first `i` letters must be replaced one time',
      'It is a large start value that a later minimum replaces',
    ],
    correct: 1,
    explanation:
      'Column 0 stands for an empty target. Each letter of `word1` must go, and one delete removes one letter. So `i` letters cost `i` deletes.',
    solution: 'DP table',
  },
  {
    question: 'How much extra space does the two rows solution use? `m` and `n` are the lengths of `word1` and `word2`.',
    difficulty: 'Easy',
    answers: ['O(n)', 'O(m)', 'O(m · n)', 'O(1)'],
    correct: 0,
    explanation:
      '`prev` and `cur` each have `n + 1` cells, one for each prefix of `word2`. The older rows are thrown away, so `m` does not matter for space.',
    solution: 'Two rows',
  },
  {
    question: '`word1` is empty. What does the two rows solution return?',
    difficulty: 'Easy',
    answers: [
      '0, since no letters can be edited',
      '1, since one insert is enough',
      'The length of `word2`',
      'An error, since the loop never runs',
    ],
    correct: 2,
    explanation:
      '`prev` starts as `[0, 1, 2, ...]`. The outer loop does not run, so the code returns `prev[n]`, which is `n`. That is right: we must insert each letter of `word2`.',
    solution: 'Two rows',
  },
  {
    question: 'Which edit does `1 + dp[i][j - 1]` stand for?',
    difficulty: 'Medium',
    answers: ['Delete `word1[i - 1]`', 'Insert `word2[j - 1]`', 'Replace `word1[i - 1]`', 'Keep `word1[i - 1]` as it is'],
    correct: 1,
    explanation:
      '`dp[i][j - 1]` already turns the first `i` letters of `word1` into the first `j - 1` letters of `word2`. Only the letter `word2[j - 1]` is still missing, so we insert it. A delete comes from `dp[i - 1][j]`.',
    solution: 'DP table',
  },
  {
    question: 'When the two letters match, the code copies `dp[i - 1][j - 1]` and ignores the other two cells. Why is this safe?',
    difficulty: 'Medium',
    answers: [
      'The other two cells always hold a larger number',
      'The other two cells are not filled at that point',
      'Inserts and deletes are not allowed on equal letters',
      'Pairing the two equal letters is free and never worse',
    ],
    correct: 3,
    explanation:
      'Neighboring cells differ by at most 1. So `1 + dp[i - 1][j]` and `1 + dp[i][j - 1]` can never be less than `dp[i - 1][j - 1]`. The other cells alone can be smaller, but using them costs one more edit.',
    solution: 'DP table',
  },
  {
    question: 'You create `cur` once, before the outer loop, and reuse it for every row. Each row still sets `cur[0] = i`, and the line `prev = cur` stays. What goes wrong?',
    difficulty: 'Hard',
    answers: [
      'The first cell of `cur` stays 0, so all the deletes are free',
      'Nothing, since each cell of `cur` is written again in every row',
      'The two arrays grow in every row, so the space becomes O(m · n)',
      'Both names point to one array, so old values are overwritten too early',
    ],
    correct: 3,
    explanation:
      '`prev = cur` copies only the reference, not the numbers. From the second row on, writing `cur[j - 1]` also changes `prev[j - 1]`. The next cell needs the old value from there. To reuse memory, keep two arrays and swap them.',
    solution: 'Two rows',
  },
  {
    question: 'Follow-up: only inserts and deletes are allowed. `L` is the length of the longest common subsequence. What is the fewest number of edits?',
    difficulty: 'Hard',
    answers: ['`m + n - L`', '`m + n - 2 · L`', '`max(m, n) - L`', '`m · n - L`'],
    correct: 1,
    explanation:
      'The letters of the longest common subsequence can stay. We delete the other `m - L` letters of `word1` and insert the other `n - L` letters of `word2`. For `"ab"` and `"cb"`, `L` is 1, so the answer is 2 + 2 - 2 = 2. With replaces allowed, one edit would be enough.',
  },
];
