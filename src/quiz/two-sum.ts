import type { QuizQuestion } from '../types/quiz';

export const twoSum: QuizQuestion[] = [
  {
    question: 'What are the time and space of the brute force solution?',
    answers: ['O(n) time, O(n) space', 'O(n²) time, O(1) space', 'O(n²) time, O(n) space', 'O(n log n) time, O(1) space'],
    correct: 1,
    explanation: 'Two nested loops check about n²/2 pairs. They use only two index variables, so the extra space is O(1).',
    solution: 'Brute force',
  },
  {
    question: 'What does the Map store in the hash map solution?',
    answers: ['Index → the number there', 'Number → how many times it appears', 'Number → its index', 'Number → its partner'],
    correct: 2,
    explanation: 'We look up a number and need its index back. So the number is the key and the index is the value, like `3 → 0`.',
    solution: 'Hash map',
  },
  {
    question: 'Why is checking the Map for `diff` faster than searching the array for it?',
    answers: [
      'A hash of the key leads almost straight to its place',
      'The Map keeps its keys sorted and uses binary search',
      'The Map is always smaller than the array',
      'The Map checks all of its keys at the same time',
    ],
    correct: 0,
    explanation:
      'The Map turns the key into a hash, which tells it where to look. So a lookup takes O(1) on average. Searching an array takes O(n), because it may check every item.',
    solution: 'Hash map',
  },
  {
    question: 'What do you give up to go from O(n²) to O(n) time?',
    answers: ['The original order of the array', 'Support for negative numbers', 'Support for repeated numbers', 'O(n) extra memory'],
    correct: 3,
    explanation:
      'The Map may store almost every number before the pair is found. This is a common trade: more memory for less time. Negative and repeated numbers still work.',
  },
  {
    question: 'You store `nums[i]` in the Map before checking for `diff`. What goes wrong for `nums = [3, 2, 4]`, `target = 6`?',
    answers: ['It returns `[1, 1]`', 'It returns `[0, 0]`', 'It returns `[]`', 'Nothing, the order does not matter'],
    correct: 1,
    explanation:
      'At index 0, `diff` is 3. The Map already holds that same 3, so the number is paired with itself. Checking first means the Map holds only earlier numbers.',
    solution: 'Hash map',
  },
  {
    question: 'In JavaScript, you replace `if (indexOf.has(diff))` with `if (indexOf.get(diff))`. When does it fail?',
    answers: ['When `diff` is negative', 'When the array has repeated numbers', 'When the partner is at index 0', 'When the partner is the last number'],
    correct: 2,
    explanation:
      '`get` returns the index, and index 0 counts as false in an `if`. So the code misses a partner at index 0. `has` asks only whether the key exists.',
    solution: 'Hash map',
  },
  {
    question: 'Follow-up: you sort the array and move two pointers inward from the ends. What is the main problem here?',
    answers: [
      'Sorting loses the original indexes',
      'Two pointers cannot find a sum',
      'It is slower than brute force',
      'It fails on negative numbers',
    ],
    correct: 0,
    explanation:
      'The problem asks for the original indexes, and sorting moves the numbers. You would have to save each index first, which costs O(n) memory. The sort also makes the time O(n log n). This method fits well when the input is already sorted.',
  },
];
