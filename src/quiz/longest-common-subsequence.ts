import type { QuizQuestion } from '../types/quiz';

export const longestCommonSubsequence: QuizQuestion[] = [
  {
    question: 'What does `dp[i][j]` hold?',
    difficulty: 'Easy',
    answers: [
      'The LCS length of the letters after `i` and `j`',
      'The LCS length of the first `i` and first `j` letters',
      'The number of common subsequences up to `i` and `j`',
      'Whether letter `i` equals letter `j`',
    ],
    correct: 1,
    explanation:
      '`i` counts letters of `text1`, and `j` counts letters of `text2`. The answer for the full strings is in the last cell, `dp[m][n]`.',
    solution: 'DP table',
  },
  {
    question: 'Why are row 0 and column 0 filled with 0?',
    difficulty: 'Easy',
    answers: [
      'The loops replace these values with the real ones later',
      'The first letters of the two strings are never compared',
      'An empty string has no letters in common with any string',
      'The first letters of the two strings are always different',
    ],
    correct: 2,
    explanation:
      'Row 0 means that no letters of `text1` are used, and column 0 means the same for `text2`. The extra row and column also let the loops read `i - 1` and `j - 1` safely.',
    solution: 'DP table',
  },
  {
    question: 'When the letters match, why does the code add 1 to `dp[i - 1][j - 1]` and not to `dp[i][j - 1]`?',
    difficulty: 'Medium',
    answers: [
      'Each letter may be used in only one match',
      'The cell on the left is not filled in yet',
      'The diagonal cell is always the largest one',
      'The cell on the left is always 0 at this point',
    ],
    correct: 0,
    explanation:
      '`dp[i][j - 1]` may already use the letter `text1[i - 1]`. Adding 1 would match it a second time. For `"a"` and `"aa"`, that would give 2, but the answer is 1.',
    solution: 'DP table',
  },
  {
    question: 'When the letters differ, why is the larger of the two neighbors the right value?',
    difficulty: 'Medium',
    answers: [
      'Both of the last letters will match later on',
      'Both of the last letters can always be dropped safely',
      'The longer string always has the larger value',
      'At least one of the last letters can be dropped safely',
    ],
    correct: 3,
    explanation:
      'The two last letters cannot be matched with each other. So we can drop one of them without losing anything. We try both options, above and left, and keep the better one. Dropping both would be too strict.',
  },
  {
    question: 'What do you lose when you use two rows instead of the full table?',
    difficulty: 'Medium',
    answers: [
      'The right result when letters repeat',
      'An easy way to rebuild the subsequence itself',
      'The right result when the strings differ in length',
      'The O(m · n) time of the full table',
    ],
    correct: 1,
    explanation:
      'To rebuild the letters, you walk back through the table from the last cell. With two rows, the older rows are gone. If you need only the length, two rows are enough, and the time stays the same.',
  },
  {
    question: 'You use one array for both `prev` and `cur`. What goes wrong?',
    difficulty: 'Hard',
    answers: [
      '`cur[j - 1]` still holds the value of the previous row',
      '`prev[j]` already holds the value of the current row',
      '`prev[j - 1]` already holds the value of the current row',
      '`cur[0]` is no longer 0 after the first row',
    ],
    correct: 2,
    explanation:
      'The match rule needs the diagonal value from the row above. But the loop has just overwritten that place. For `"a"` and `"aa"`, the result would be 2 instead of 1. To use one array, you must save the old value in a variable first.',
    solution: 'Two rows',
  },
  {
    question: 'Follow-up: find the longest common substring, where the letters must be next to each other. What changes?',
    difficulty: 'Hard',
    answers: [
      'Letters that match give the diagonal value without adding 1',
      'Letters that match add 1 to the larger of the two neighbors',
      'Letters that differ give 0, and the answer is the last cell',
      'Letters that differ give 0, and the answer is the largest cell',
    ],
    correct: 3,
    explanation:
      'Each cell now holds the length of a common piece that ends at both letters. A mismatch breaks the piece, so the cell is 0. The best piece can end anywhere, so you must track the largest cell.',
  },
];
