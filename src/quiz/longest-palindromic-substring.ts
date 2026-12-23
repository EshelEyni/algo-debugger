import type { QuizQuestion } from '../types/quiz';

export const longestPalindromicSubstring: QuizQuestion[] = [
  {
    question: 'A piece has more than three letters. When does the DP mark it as a palindrome?',
    difficulty: 'Easy',
    answers: [
      'When its ends match and the inside is a palindrome',
      'When both of its halves are palindromes',
      'When its ends match and its length is odd',
      'When all of its letters appear an even number of times',
    ],
    correct: 0,
    explanation:
      'For `"abba"`, the ends are both `a` and the inside is `"bb"`, so it is a palindrome. Matching ends alone are not enough: `"abca"` has matching ends, but `"bc"` is not a palindrome.',
    solution: 'DP table',
  },
  {
    question: 'Why are there `2n - 1` centers for a string of length n?',
    difficulty: 'Easy',
    answers: [
      'Each palindrome has a left center and a right center',
      'There are n letters and n - 1 gaps between them',
      'Each letter is a center twice, except the last one',
      'There are n starts and n - 1 possible ends',
    ],
    correct: 1,
    explanation:
      'An odd palindrome like `"aba"` has a letter in the middle. An even one like `"abba"` has a gap in the middle. If you check only the letters, you miss every even palindrome.',
    solution: 'Expand around center',
  },
  {
    question: 'Why does the outer loop go from `i = n - 1` down to 0?',
    difficulty: 'Medium',
    answers: [
      'The longest palindrome is usually near the end',
      '`dp[i][j]` needs `dp[i - 1][j + 1]` from the row above',
      '`dp[i][j]` needs `dp[i + 1][j - 1]` from the row below',
      'It lets the code stop at the first palindrome',
    ],
    correct: 2,
    explanation:
      'The inside of `s[i..j]` starts at `i + 1`. Its row must be filled before row `i`. If `i` went upward, the code would read cells that are still false and miss longer palindromes.',
    solution: 'DP table',
  },
  {
    question: 'When the `while` loop stops, why is the palindrome length `r - l - 1`?',
    difficulty: 'Medium',
    answers: [
      'The pointers stop on the ends of the palindrome',
      'The center letter must not be counted twice',
      'The string indexes start at 0 and not at 1',
      'Both pointers have gone one step too far',
    ],
    correct: 3,
    explanation:
      'The loop stops when `l` and `r` are outside the palindrome. The palindrome is `s[l + 1..r - 1]`, and its length is `r - l - 1`. With `l = 0` and `r = 4`, it covers indexes 1 to 3, which is 3 letters.',
    solution: 'Expand around center',
  },
  {
    question: 'Why might you choose "Expand around center" over the DP table?',
    difficulty: 'Medium',
    answers: [
      'It has the same worst-case time but uses less space',
      'It finds even palindromes, and the table does not',
      'It has a better worst-case time and the same space',
      'It has a better worst-case time but uses more space',
    ],
    correct: 0,
    explanation:
      'Both take O(n²) time in the worst case. The table stores n² cells. Expanding needs only a few variables, so its extra space is O(1).',
  },
  {
    question: 'For `"ababd"`, the DP table returns `"bab"`, but expanding returns `"aba"`. Why?',
    difficulty: 'Hard',
    answers: [
      'Expanding checks odd centers first and then even ones',
      'Expanding prefers the palindrome that comes first in the alphabet',
      'The table keeps the last longest palindrome that it finds',
      'The table tries later starts first, and a tie does not replace the best',
    ],
    correct: 3,
    explanation:
      'Both have length 3, and both are valid answers. The table fills rows from the bottom, so it meets `"bab"` at start 1 before `"aba"` at start 0. The code uses `>`, so an equal length does not replace the first find.',
  },
  {
    question: 'Idea: reverse `s`, then return the longest common substring of `s` and its reverse. Why is this not always right?',
    difficulty: 'Hard',
    answers: [
      'A palindrome in `s` may be missing from the reverse',
      'The match may come from two different places in `s`',
      'The reverse may contain letters that `s` does not have',
      'It can find palindromes only when their length is odd',
    ],
    correct: 1,
    explanation:
      'Take `s = "abcdefcba"`. Its reverse is `"abcfedcba"`. Both contain `"abc"`, but `"abc"` is not a palindrome. You must also check that the two positions match.',
  },
];
