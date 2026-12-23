import type { QuizQuestion } from '../types/quiz';

export const interleavingString: QuizQuestion[] = [
  {
    question: 'Why does the code first compare the lengths?',
    difficulty: 'Easy',
    answers: [
      'The table must have as many rows as columns',
      '`s3` must use every letter of `s1` and `s2`',
      '`s3` must be longer than `s1` and `s2` together',
      '`s1` and `s2` must have the same length',
    ],
    correct: 1,
    explanation:
      'An interleaving takes all the letters of both strings and no others. So the lengths must add up exactly. If they do not, the answer is false at once.',
  },
  {
    question: 'What does `dp[i][j]` mean?',
    difficulty: 'Easy',
    answers: [
      'Letters `i` to `j` of `s3` come from only one string',
      'Letter `i` of `s1` is the same as letter `j` of `s2`',
      'The first `i` and first `j` letters can form the start of `s3`',
      'The first `i` letters of `s1` equal the first `j` of `s2`',
    ],
    correct: 2,
    explanation:
      'It uses the first `i` letters of `s1` and the first `j` letters of `s2`. Together they must form the first `i + j` letters of `s3`. The answer is `dp[m][n]`.',
    solution: 'DP table',
  },
  {
    question: 'Why does the code compare with `s3[i + j - 1]`?',
    difficulty: 'Medium',
    answers: [
      'It is the letter in the middle of `s3`',
      'It is the last of the `i + j` letters used so far',
      'It is the letter where `s1` ends and `s2` begins',
      'It is the next letter of `s3` that is not used yet',
    ],
    correct: 1,
    explanation:
      'With `i` letters from one string and `j` from the other, `i + j` letters of `s3` are covered. Indexes start at 0, so the last one is at `i + j - 1`. This also means that we do not need a third index for `s3`.',
  },
  {
    question: 'A greedy plan walks through `s3` and takes a letter from `s1` whenever it matches, and otherwise from `s2`. For which input does it fail?',
    difficulty: 'Medium',
    answers: [
      '`s1 = "ab"`, `s2 = "ab"`, `s3 = "abab"`',
      '`s1 = "ab"`, `s2 = "cd"`, `s3 = "acbd"`',
      '`s1 = "aa"`, `s2 = "bb"`, `s3 = "abab"`',
      '`s1 = "ab"`, `s2 = "ac"`, `s3 = "acab"`',
    ],
    correct: 3,
    explanation:
      'The plan takes the first `a` from `s1`. Next it needs a `c`, but the strings offer `b` and `a`. The right start is to take `"ac"` from `s2`. When both strings match, you must try both options, and the DP does that.',
  },
  {
    question: 'In the one row solution, which cells do `dp[j]` and `dp[j - 1]` stand for just before `dp[j]` is updated?',
    difficulty: 'Medium',
    answers: [
      'The cell above and the cell to the left',
      'The current cell and the cell above',
      'The cell above and the diagonal cell',
      'The cell to the left and the cell above',
    ],
    correct: 0,
    explanation:
      '`dp[j]` was last set in row `i - 1`, so it is the cell above. `dp[j - 1]` was set a moment ago in row `i`, so it is the cell to the left. These are the two cells that the rules need.',
    solution: 'One row',
  },
  {
    question: 'In the one row solution, you set `dp[j] = true` when a rule works and leave it alone otherwise. What goes wrong?',
    difficulty: 'Hard',
    answers: [
      'A true from the row above can stay when it should become false',
      'The row must be longer, or the last letter of `s2` is missed',
      'A false from the row above can stay when it should become true',
      'The first cell of the row is never set, so all cells stay false',
    ],
    correct: 0,
    explanation:
      'The full table starts each cell as false, but one row still holds old values. Take `s1 = "b"`, `s2 = "a"`, `s3 = "aa"`. The old true values stay, and the code returns true instead of false. So the code must always assign `dp[j]`.',
    solution: 'One row',
  },
  {
    question: 'Follow-up: count how many ways there are to interleave `s1` and `s2` into `s3`. What changes in the DP table?',
    difficulty: 'Hard',
    answers: [
      'Store the same true or false values, and count the true cells',
      'Store counts, and multiply the results of the two rules',
      'Store counts, and keep the larger of the two rules',
      'Store counts, and add the results of the two rules',
    ],
    correct: 3,
    explanation:
      'The last letter comes from `s1` or from `s2`. These are different ways, so their counts add up. For `s1 = "a"`, `s2 = "a"`, `s3 = "aa"`, the answer is 1 + 1 = 2. Start with `dp[0][0] = 1`.',
    solution: 'DP table',
  },
];
