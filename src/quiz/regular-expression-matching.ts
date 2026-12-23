import type { QuizQuestion } from '../types/quiz';

export const regularExpressionMatching: QuizQuestion[] = [
  {
    question: 'Which string does the pattern `ab*c` not match?',
    difficulty: 'Easy',
    answers: ['`abbbc`', '`ababc`', '`ac`', '`abc`'],
    correct: 1,
    explanation:
      'The star belongs only to the letter just before it, `b`. So the pattern means one `a`, then zero or more `b`, then one `c`. It cannot repeat the whole pair `ab`.',
  },
  {
    question: 'What does the variable `first` tell us?',
    difficulty: 'Easy',
    answers: [
      'If `p[j]` has a star after it',
      'If the rest of `s` fits the rest of `p`',
      'If `i` and `j` are both still 0',
      'If `s[i]` exists and fits `p[j]`',
    ],
    correct: 3,
    explanation:
      '`first` compares one letter of `s` with one symbol of `p`. A `.` fits any letter. The check `i < s.length` (`i < len(s)` in Python) matters too, because `s` may end before the pattern does.',
  },
  {
    question: 'In the star case, the code pushes `[i + 1, j]`. Why does `j` stay the same?',
    difficulty: 'Medium',
    answers: [
      'So the star is skipped in the next step',
      'So the letter before the star is required',
      'So the same star can match more letters after this one',
      'So the code can go back to the last letter',
    ],
    correct: 2,
    explanation:
      'We used the star for one letter, `s[i]`. The same star may match the next letter too, so we stay on it. The other choice, `[i, j + 2]`, moves past the star.',
    solution: 'Backtracking',
  },
  {
    question: 'The outer loop starts at `i = m`, where no letters of `s` are left. Why is this row needed?',
    difficulty: 'Medium',
    answers: [
      'The code needs the value of the letter `s[m]` there',
      'The rest of the pattern can still match, like `a*`',
      'The loop must set the cell `dp[m][n]` to `true` there',
      'The other rows read it only when `s` is an empty string',
    ],
    correct: 1,
    explanation:
      'A pattern such as `a*b*` matches an empty string. Row `m` finds these cases. For `s = "a"` and `p = "ab*"`, the answer depends on `dp[1][1]`, which is in this row. `dp[m][n]` is set before the loops.',
    solution: 'DP table',
  },
  {
    question: 'Why is the DP table faster than backtracking in the worst case?',
    difficulty: 'Medium',
    answers: [
      'It works out each pair `(i, j)` only once',
      'It stops as soon as it finds one full match',
      'It tries the longest match of each star first',
      'It reads each letter of `s` only one time',
    ],
    correct: 0,
    explanation:
      'Backtracking can reach the same pair `(i, j)` in many ways and repeat all the work after it. There are only (m + 1) · (n + 1) pairs, and each takes O(1) work in the table. The table does not stop early: it fills every cell.',
  },
  {
    question: 'The `j` loop also visits positions where `p[j]` is the star itself. Why does this not harm the result?',
    difficulty: 'Hard',
    answers: [
      'The loop goes in steps of two, so it jumps over them',
      'The star is treated as `.`, so it fits any letter',
      'No path from `dp[0][0]` ever reads those cells',
      'Those cells are filled again when `j` gets smaller',
    ],
    correct: 2,
    explanation:
      'When `p[j + 1]` is a star, the code reads `dp[i][j + 2]` and `dp[i + 1][j]`. So it jumps over the star. For `a*b`, it goes from 0 to 2 and never to 1. The cells at the star are filled, but nothing depends on them.',
    solution: 'DP table',
  },
  {
    question: 'You change the star case: if `first` is true, push only `[i + 1, j]`, and never the skip. Which input now gives a wrong result?',
    difficulty: 'Hard',
    answers: ['`s = "aab"`, `p = "c*a*b"`', '`s = "nnn"`, `p = "n*"`', '`s = "ab"`, `p = ".*c"`', '`s = "aa"`, `p = "a*a"`'],
    correct: 3,
    explanation:
      'Now the star takes as many letters as it can. In `a*a`, it takes both letters, and none is left for the last `a`. The code returns `false`, but the right answer is `true`. In the other three inputs, taking the most letters does no harm.',
    solution: 'Backtracking',
  },
];
