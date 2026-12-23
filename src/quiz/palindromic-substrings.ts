import type { QuizQuestion } from '../types/quiz';

export const palindromicSubstrings: QuizQuestion[] = [
  {
    question: 'What is the smallest possible answer for a string of length n?',
    difficulty: 'Easy',
    answers: ['n - 1', '1', 'n', '0'],
    correct: 2,
    explanation: 'Each single letter is a palindrome, so there are always at least n. `"abc"` gives exactly 3.',
  },
  {
    question: 'What does each `count++` (`count += 1` in Python) in the `while` loop count?',
    difficulty: 'Easy',
    answers: [
      'One new palindrome, `s[l..r]`',
      'One letter that appears twice',
      'One center that was fully checked',
      'One pair of letters that does not match',
    ],
    correct: 0,
    explanation:
      'The loop runs only while the two ends match, so `s[l..r]` is a palindrome. Then the pointers move out to try a longer one. One center can add many palindromes.',
    solution: 'Expand around center',
  },
  {
    question: 'Why does the code skip the check of the inside when `j - i < 3`?',
    difficulty: 'Medium',
    answers: [
      'Short pieces were already counted as single letters',
      'The inside has at most one letter',
      'Short pieces are palindromes even if the ends differ',
      'The inside was checked in the row above',
    ],
    correct: 1,
    explanation:
      '`j - i < 3` means a length of 1, 2 or 3. After removing the ends, zero letters or one letter is left. That is always a palindrome, so matching ends are enough. The ends must still match: `"ab"` is not a palindrome.',
    solution: 'DP table',
  },
  {
    question: 'Which string of length n makes "Expand around center" do the most work?',
    difficulty: 'Medium',
    answers: [
      'Two letters that take turns',
      'A sorted string with many different letters',
      'One letter repeated n times',
      'n letters that are all different',
    ],
    correct: 2,
    explanation:
      'With one repeated letter, every center expands until it hits an edge. That takes O(n²) steps in total. If all the letters are different, each center stops almost at once, and the total is only O(n).',
    solution: 'Expand around center',
  },
  {
    question: 'Different centers may expand over the same letters. Why is no palindrome counted twice?',
    difficulty: 'Medium',
    answers: [
      'Each center stops at the first palindrome',
      'The centers never expand past each other',
      'The code stores each palindrome in a set',
      'Each palindrome has exactly one center',
    ],
    correct: 3,
    explanation:
      'A substring at a fixed position has one middle: a letter or a gap. So only that center can produce it. The same text at another position has another center, and the problem counts it separately.',
    solution: 'Expand around center',
  },
  {
    question: 'Suppose the code used only the n letters as centers. What would it return for `"aaa"`?',
    difficulty: 'Hard',
    answers: ['3', '4', '6', '5'],
    correct: 1,
    explanation:
      'It would find the three single letters and the full `"aaa"` from the middle letter. That makes 4. It would miss the two copies of `"aa"`, because their centers are gaps. The right answer is 6.',
    solution: 'Expand around center',
  },
  {
    question: 'Suppose the rows went from `i = 0` up to `n - 1`. What would the code return for `"aaaa"`?',
    difficulty: 'Hard',
    answers: [
      '10, because the row order does not matter',
      '7, because it finds only lengths 1 and 2',
      '4, because it finds only single letters',
      '9, because it misses the full string',
    ],
    correct: 3,
    explanation:
      'The full string needs `dp[1][2]`, but row 1 is not filled yet when row 0 runs. The cell is still false, so the full string is missed. Pieces of up to three letters do not read the inside, so 4 + 3 + 2 = 9 are found. The right answer is 10.',
    solution: 'DP table',
  },
];
