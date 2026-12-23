import type { QuizQuestion } from '../types/quiz';

export const palindromePartitioning: QuizQuestion[] = [
  {
    question: 'When `start` reaches the end of the string, the code records `parts` with no further check. Why is that right?',
    difficulty: 'Easy',
    answers: [
      'The whole string must be a palindrome by then',
      'Wrong splits are removed from the result later',
      'Each piece in `parts` has only one letter',
      'Only palindromes were ever added to `parts`',
    ],
    correct: 3,
    explanation:
      'The code tests each piece before it pushes the longer split. So every split on the stack has only palindromes. When the pieces cover the whole string, the split is an answer.',
  },
  {
    question: 'How many ways are there to split `aaa` into palindromes?',
    difficulty: 'Easy',
    answers: ['3', '6', '4', '8'],
    correct: 2,
    explanation:
      'Every piece of `aaa` is a palindrome, so every split counts. There are 2 gaps between the letters, and each one is cut or not. That gives 2 · 2 = 4: `a|a|a`, `aa|a`, `a|aa` and `aaa`.',
  },
  {
    question: 'In which kind of string does the search do the most work?',
    difficulty: 'Medium',
    answers: [
      'All letters are the same',
      'All letters are different',
      'The letters are in sorted order',
      'The whole string is one palindrome',
    ],
    correct: 0,
    explanation:
      'With equal letters, every piece passes the test, so all 2ⁿ⁻¹ splits are built. With different letters, only pieces of one letter pass, and there is a single split. A palindrome like `abcba` still has few palindromes inside.',
  },
  {
    question: 'What is the test `j - i < 2` for?',
    difficulty: 'Medium',
    answers: [
      'Pieces of 1 or 2 letters are always palindromes',
      'Pieces of 1 or 2 letters have no inside to look up',
      'Pieces longer than 2 letters cannot be palindromes',
      'Pieces of 2 letters must be cut into two parts',
    ],
    correct: 1,
    explanation:
      'For `bb`, the inside would run from `i + 1` to `j - 1`, which is empty. The table has no true value for it. So matching ends are enough. A piece like `ab` still fails, because its ends differ.',
    solution: 'Palindrome table first',
  },
  {
    question: 'The worst-case bound is O(n · 2ⁿ) in both solutions. What does the table save?',
    difficulty: 'Medium',
    answers: [
      'Building splits that turn out to be wrong at the end',
      'Copying the list of parts for each longer split',
      'Keeping more than one split on the stack at a time',
      'Comparing the letters of the same piece again and again',
    ],
    correct: 3,
    explanation:
      'Many splits test the same piece, for example `s[5..9]`. The table compares each piece once, in O(n²) for all of them. After that, each test is one lookup. Lists are still copied, which is why the bound stays the same.',
    solution: 'Palindrome table first',
  },
  {
    question: 'You make `i` go up from 0 when you fill the table. What is the result for `abba`?',
    difficulty: 'Hard',
    answers: [
      'The split `["abba"]` is missing',
      'The split `["a", "bb", "a"]` is missing',
      'Both of the longer splits are missing',
      'No split is missing',
    ],
    correct: 0,
    explanation:
      'The entry for `abba` needs the entry for its inside, `bb`. That one is in the next row, which is still false. So `abba` counts as no palindrome. `bb` needs no inside, so `["a", "bb", "a"]` is still found.',
    solution: 'Palindrome table first',
  },
  {
    question: 'Follow-up: you need only the smallest number of cuts. What is the best method?',
    difficulty: 'Hard',
    answers: [
      'Cut off the longest palindrome each time, in O(n²)',
      'Run the same search and stop at the first split',
      'Compute the fewest cuts for each prefix, in O(n²)',
      'Build all the splits and return the shortest one',
    ],
    correct: 2,
    explanation:
      'With the palindrome table, each prefix tries every last piece and reuses the best result before it. Taking the longest palindrome first can fail. For `aaaaba` it gives `aaaa|b|a`, but `aaa|aba` needs only one cut.',
  },
];
