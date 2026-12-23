import type { QuizQuestion } from '../types/quiz';

export const letterCombinationsOfAPhoneNumber: QuizQuestion[] = [
  {
    question: 'How many combinations does `"234"` have?',
    difficulty: 'Easy',
    answers: ['9', '12', '81', '27'],
    correct: 3,
    explanation:
      'Each of these digits has three letters. You choose one letter per digit, so you multiply: 3 · 3 · 3 = 27. Adding the letters would give only 9.',
  },
  {
    question: 'Most digits have three letters. Why is the bound 4ⁿ and not 3ⁿ?',
    difficulty: 'Easy',
    answers: [
      'The empty string counts as a fourth letter',
      'The digits 7 and 9 have four letters',
      'Each string is copied one more time',
      'The digits 0 and 1 also need an entry',
    ],
    correct: 1,
    explanation:
      'The worst case is an input like `"7979"`, where every digit has four letters. Then there are 4ⁿ strings. Each has n letters, so the total is O(n · 4ⁿ).',
  },
  {
    question: 'You delete the check for an empty input. What do both solutions return for `""`?',
    difficulty: 'Medium',
    answers: ['An empty list', 'A list with one empty string', 'An error for a missing digit', 'An endless loop'],
    correct: 1,
    explanation:
      'Both start from one empty string. With no digits, that string is already complete, so it is returned. The task asks for an empty list, so the check is needed.',
  },
  {
    question: 'The stack holds only strings. How does the code know which digit comes next?',
    difficulty: 'Medium',
    answers: [
      'The last letter of the string shows that digit',
      'The size of the stack is the index of that digit',
      'The digits are removed from the input one by one',
      'The length of the string is the index of that digit',
    ],
    correct: 3,
    explanation:
      'Each digit adds one letter. So a string with 2 letters has used the digits at index 0 and 1, and the next is at index 2. This saves a second value in each stack item.',
    solution: 'Backtracking (a stack)',
  },
  {
    question: 'You push the letters in normal order, not in reverse. What changes?',
    difficulty: 'Medium',
    answers: [
      'The result is the same, in the same order',
      'Each string has its letters in reverse order',
      'The result has the same strings in reverse order',
      'Some strings are missing from the result',
    ],
    correct: 2,
    explanation:
      'The stack pops the last pushed item first. So for `"34"`, the search starts with `fi` and ends with `dg`. All the strings are still built. The task allows any order, so the answer is still valid.',
    solution: 'Backtracking (a stack)',
  },
  {
    question: 'Do not count the answer. How many strings can wait on the stack at once for n digits, as a tightest bound?',
    difficulty: 'Hard',
    answers: ['O(n)', 'O(1)', 'O(4ⁿ)', 'O(n²)'],
    correct: 0,
    explanation:
      'Each pop pushes at most four longer strings, so the stack grows by at most 3 per level. There are n levels, so it holds at most 3n + 1 strings. The other solution keeps a full level in memory, up to 4ⁿ strings.',
    solution: 'Backtracking (a stack)',
  },
  {
    question: 'Follow-up: you want only combinations that are real words from a dictionary. What saves the most work for a long input?',
    difficulty: 'Hard',
    answers: [
      'Build all the combinations, and look up each one in a set',
      'Follow a trie of the words, and drop prefixes that no word has',
      'Sort the dictionary, and compare each word with each combination',
      'Build all the combinations, and drop those without a vowel',
    ],
    correct: 1,
    explanation:
      'Few prefixes begin a real word. For `"999"`, no word starts with `zx`, so that branch ends at once. A set gives fast lookups too, but it helps only after all the combinations have been built.',
  },
];
