import type { QuizQuestion } from '../types/quiz';

export const groupAnagrams: QuizQuestion[] = [
  {
    question: 'Why does the sorted word work as a key?',
    difficulty: 'Easy',
    answers: [
      'All anagrams of a word sort to the same string',
      'A Map can look up only strings that are sorted',
      'Sorting puts anagrams next to each other in `strs`',
      'A sorted word is shorter than the original',
    ],
    correct: 0,
    explanation:
      'Anagrams have the same letters, so sorting gives the same result. `"cat"` and `"act"` both become `"act"`. The code sorts the letters inside each word. It never sorts `strs` itself.',
    solution: 'Sorting',
  },
  {
    question: 'What does each value in `groups` hold?',
    difficulty: 'Easy',
    answers: [
      'The number of words that share a key',
      'The indexes of the words in `strs`',
      'The original words that share a key',
      'The sorted letters of each word',
    ],
    correct: 2,
    explanation:
      'The key describes the letters, and the value is a list of words. For the key `"act"` the list is `["act", "cat"]`. At the end, these lists are the answer.',
  },
  {
    question: 'There are m words of length n. What does the count array solution improve over sorting?',
    difficulty: 'Medium',
    answers: [
      'The number of words to read drops from m to n',
      'The total space drops from O(m · n) to O(1)',
      'The Map lookups drop from O(log m) to O(1)',
      'The work per word drops from O(n log n) to O(n)',
    ],
    correct: 3,
    explanation:
      'Counting reads each letter once, so a word costs O(n). Sorting its letters costs O(n log n). Both solutions still read all m words and store all of them.',
  },
  {
    question: 'In the Python code, why is `count` turned into a tuple before it becomes a key?',
    difficulty: 'Medium',
    answers: [
      'A tuple sorts its items, so the order is fixed',
      'A list can change, so it cannot be a dict key',
      'A list of 26 numbers is too long for a dict key',
      'A tuple drops the zeros, so the key is shorter',
    ],
    correct: 1,
    explanation:
      'A dict key must be hashable, and a list is not, because it can change. `groups[count]` would raise a `TypeError`. A tuple holds the same 26 numbers in the same order and cannot change.',
    solution: 'Count array',
  },
  {
    question: 'All the words have only 3 letters. Why might sorting be faster in practice than counting?',
    difficulty: 'Medium',
    answers: [
      'Counting still handles 26 numbers for every word',
      'Sorting 3 letters needs no comparisons at all',
      'Counting becomes O(n²) when the words are short',
      'Sorting creates fewer groups than counting does',
    ],
    correct: 0,
    explanation:
      'The count array builds and joins 26 numbers, even for a word of 3 letters. Sorting 3 letters takes only a few steps. Big O hides this fixed cost of 26. It matters when n is small.',
  },
  {
    question: "In the JavaScript code, what can go wrong if you write `count.join('')` instead of `count.join(',')`?",
    difficulty: 'Hard',
    answers: [
      'Words that are anagrams can get different keys',
      'The key becomes a number and loses its zeros',
      'Words with different letters can get the same key',
      'The Map treats every key as a new object',
    ],
    correct: 2,
    explanation:
      'Counts can have two digits. One `a` and eleven `b` gives 1, 11. Eleven `a` and one `b` gives 11, 1. Without commas both start with `111`, followed by the same zeros, so the keys are equal. The comma keeps the counts apart.',
    solution: 'Count array',
  },
  {
    question: 'Someone uses the sum of the letter positions (a = 1, b = 2, …) as the key. Which pair shows the bug?',
    difficulty: 'Hard',
    answers: ['`"ab"` and `"ba"`', '`"ad"` and `"bc"`', '`"a"` and `"aa"`', '`"abc"` and `"abd"`'],
    correct: 1,
    explanation:
      '`"ad"` gives 1 + 4 = 5, and `"bc"` gives 2 + 3 = 5. They share a key but are not anagrams. A key must be equal only for anagrams. `"ab"` and `"ba"` also share a key, but they should.',
  },
];
