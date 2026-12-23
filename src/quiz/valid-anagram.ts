import type { QuizQuestion } from '../types/quiz';

export const validAnagram: QuizQuestion[] = [
  {
    question: 'Why do both solutions compare the lengths first?',
    difficulty: 'Easy',
    answers: [
      'Strings of different lengths can never be anagrams',
      'Sorting only works on strings of equal length',
      'It lowers the time complexity to O(log n)',
      'A Map cannot hold letters from two strings',
    ],
    correct: 0,
    explanation:
      'Anagrams use the same letters the same number of times, so their lengths must match. The check costs O(1) and can end the function at once.',
  },
  {
    question: 'What is the time complexity of the sorting solution?',
    difficulty: 'Easy',
    answers: ['O(n)', 'O(n²)', 'O(n log n)', 'O(log n)'],
    correct: 2,
    explanation: 'Sorting both strings costs O(n log n). Comparing the sorted letters costs only O(n). The larger part decides the total.',
    solution: 'Sorting',
  },
  {
    question: 'What does the Map store in the hash map solution?',
    difficulty: 'Easy',
    answers: ['Letter → its index in `s`', 'Letter → how many are left to use', 'Index → the letter in `s`', 'Letter → its place in the alphabet'],
    correct: 1,
    explanation: 'The first loop counts each letter of `s`. The second loop uses up one count for each letter of `t`.',
    solution: 'Hash map',
  },
  {
    question: 'The Map grows as we read `s`. Why is its space still O(1)?',
    difficulty: 'Medium',
    answers: [
      'The Map is deleted when the function returns',
      'The Map stores numbers, not strings',
      'The counts all go back to 0 at the end',
      'There are only 26 possible letters',
    ],
    correct: 3,
    explanation:
      'The input has only lowercase English letters. So the Map never holds more than 26 keys, however long the strings are. A fixed limit counts as O(1).',
    solution: 'Hash map',
  },
  {
    question: 'Why is it not enough to compare the set of letters in `s` with the set of letters in `t`?',
    difficulty: 'Medium',
    answers: [
      'A set keeps the letters in the wrong order',
      'Building a set takes O(n²) time',
      'A set ignores how many times a letter appears',
      'A set can only store numbers',
    ],
    correct: 2,
    explanation:
      '`"aab"` and `"abb"` have the same length and the same set of letters, `a` and `b`. But they are not anagrams, because the counts differ.',
  },
  {
    question: 'The second loop reads only the letters of `t`. How does the code know that no letter of `s` is left over?',
    difficulty: 'Hard',
    answers: [
      'It checks at the end that the Map is empty',
      'The lengths are equal, so every count must end at 0',
      'The Map deletes each letter when its count reaches 0',
      'The first loop already compared `s` with `t`',
    ],
    correct: 1,
    explanation:
      'Each letter of `t` uses up one count from `s`. The strings have the same length, so if every letter of `t` finds a count, all the counts are used. Without the length check, `s = "abc"` and `t = "ab"` would return `true`, and nothing would notice the extra `c`.',
    solution: 'Hash map',
  },
  {
    question: 'Follow-up: the strings may now contain any Unicode character. What changes in the hash map solution?',
    difficulty: 'Hard',
    answers: [
      'The time becomes O(n log n)',
      'The Map must be replaced by an array of 26 counts',
      'It stops working, so you must sort instead',
      'The space becomes O(k), for k different characters',
    ],
    correct: 3,
    explanation:
      'A Map accepts any character as a key, so the idea still works. But the limit of 26 keys is gone. The space now depends on how many different characters appear, up to O(n). An array of 26 counts would break.',
    solution: 'Hash map',
  },
];
