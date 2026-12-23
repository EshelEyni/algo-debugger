import type { QuizQuestion } from '../types/quiz';

export const distinctSubsequences: QuizQuestion[] = [
  {
    question: 'What does `dp[i][j]` hold?',
    difficulty: 'Easy',
    answers: [
      'Ways to find the first `i` letters of `s` in the first `j` letters of `t`',
      'Ways to find the first `j` letters of `t` in the first `i` letters of `s`',
      'Length of the longest common subsequence of the two prefixes',
      'Whether the first `j` letters of `t` appear in the first `i` letters of `s`',
    ],
    correct: 1,
    explanation:
      'The table counts ways, so each cell is a number and not a yes or no. `i` counts letters of `s`, and `j` counts letters of `t`. So `dp[m][n]` is the answer for the full strings.',
    solution: 'DP table',
  },
  {
    question: 'Why does the code set every `dp[i][0]` to 1?',
    difficulty: 'Easy',
    answers: [
      'Each letter of `s` matches at least one letter of `t`',
      'Each letter of `s` is one subsequence on its own',
      'It is a dummy value that the main loop replaces',
      'There is one way to form an empty string: pick nothing',
    ],
    correct: 3,
    explanation:
      'Column 0 stands for an empty `t`. From any part of `s`, you can form it in exactly one way: skip every letter. The main loop starts at `j = 1`, so it never replaces these values. With 0 there, every count would stay 0.',
    solution: 'DP table',
  },
  {
    question: 'What do both solutions return when `t` is longer than `s`?',
    difficulty: 'Easy',
    answers: [
      '0, because a subsequence of `s` cannot be longer than `s`',
      '1, because the empty subsequence always counts as a match',
      '-1, because the code treats this input as a special case',
      'Nothing, because the code reads past the end of `s` and fails',
    ],
    correct: 0,
    explanation:
      'You form a subsequence by leaving letters out, so it is never longer than `s`. The code needs no special check. Each letter of `s` can match at most one letter of `t`, so the last count never leaves 0.',
  },
  {
    question: 'When `s[i - 1]` equals `t[j - 1]`, why does the code still count `dp[i - 1][j]`?',
    difficulty: 'Medium',
    answers: [
      'The letter of `s` may be used a second time',
      'It cancels the ways that were counted twice',
      'Some ways match `t` without this letter of `s`',
      'The two letters may differ in a later row',
    ],
    correct: 2,
    explanation:
      'A match gives a choice, not a duty. Take `s = "caat"` and `t = "cat"`. At the second `a`, we can use it, or keep the way that used the first `a`. Both ways count, so the code adds the two numbers.',
    solution: 'DP table',
  },
  {
    question: 'What is in `dp` at the end for `s = "bbb"` and `t = "bb"`?',
    difficulty: 'Medium',
    answers: ['`[1, 1, 1]`', '`[1, 3, 1]`', '`[1, 3, 3]`', '`[1, 2, 3]`'],
    correct: 2,
    explanation:
      'The row starts as `[1, 0, 0]`. After each `b` it becomes `[1, 1, 0]`, then `[1, 2, 1]`, then `[1, 3, 3]`. There are 3 ways to pick one `b`, and 3 ways to pick two of them.',
    solution: 'One row',
  },
  {
    question: 'You change the inner loop so that `j` goes up from 1 to `n`. What does the code return for `s = "a"` and `t = "aa"`?',
    difficulty: 'Hard',
    answers: ['1', '0', '2', 'It never ends'],
    correct: 0,
    explanation:
      'At `j = 1`, `dp[1]` becomes 1. At `j = 2`, the code adds this new `dp[1]`, so `dp[2]` becomes 1. The single `a` was used twice. The right answer is 0, and the loop that goes down gives it.',
    solution: 'One row',
  },
  {
    question: 'Follow-up: you must also list which positions of `s` form each way. Why is one row not enough?',
    difficulty: 'Hard',
    answers: [
      'It counts the same way more than once when letters repeat',
      'It reads the letters of `t` from the last one to the first',
      'It cannot tell an empty `t` from a letter that is missing',
      'It overwrites the earlier counts that we need to walk back',
    ],
    correct: 3,
    explanation:
      'To list the ways, we start at `dp[m][n]` and go back. At each step we ask if the letter was skipped or used. This needs the counts for every prefix of `s`. The full table keeps them, but one row holds only the latest ones.',
    solution: 'One row',
  },
];
