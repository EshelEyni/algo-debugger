import type { QuizQuestion } from '../types/quiz';

export const twoSum: QuizQuestion[] = [
  {
    question: 'What are the time and space of the brute force solution?',
    difficulty: 'Easy',
    answers: ['O(n) time, O(n) space', 'O(n²) time, O(1) space', 'O(n²) time, O(n) space', 'O(n log n) time, O(1) space'],
    correct: 1,
    explanation: 'Two nested loops check about n²/2 pairs. They use only two index variables, so the extra space is O(1).',
    solution: 'Brute force',
  },
  {
    question: 'What does the Map store in the hash map solution?',
    difficulty: 'Easy',
    answers: ['Index → the number there', 'Number → how many times it appears', 'Number → its index', 'Number → its partner'],
    correct: 2,
    explanation: 'We look up a number and need its index back. So the number is the key and the index is the value, like `3 → 0`.',
    solution: 'Hash map',
  },
  {
    question: 'Why is checking the Map for `diff` faster than searching the array for it?',
    difficulty: 'Medium',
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
    difficulty: 'Medium',
    answers: ['The original order of the array', 'Support for negative numbers', 'Support for repeated numbers', 'O(n) extra memory'],
    correct: 3,
    explanation:
      'The Map may store almost every number before the pair is found. This is a common trade: more memory for less time. Negative and repeated numbers still work.',
  },
  {
    question: 'For each number, the solution first checks the Map for `diff`. Only then does it store the number. Why in this order?',
    difficulty: 'Medium',
    answers: [
      'So that each lookup in the Map is faster',
      'So that a number is never paired with itself',
      'So that repeated numbers are never stored',
      'So that the Map stays sorted',
    ],
    correct: 1,
    explanation:
      'Take `nums = [3, 2, 4]` and `target = 6`. The first number is 3, and it needs another 3. The Map is still empty, so the code moves on and later finds 2 + 4. If the 3 were stored first, it would find itself and return `[0, 0]`, which is wrong.',
    solution: 'Hash map',
  },
  {
    question: 'In the JavaScript code, why does the `if` use `indexOf.has(diff)` and not `indexOf.get(diff)`?',
    difficulty: 'Hard',
    answers: [
      '`get` is much slower than `has`',
      '`get` removes the number from the Map',
      '`get` can return index 0, which counts as false',
      '`get` throws an error if the key is missing',
    ],
    correct: 2,
    explanation:
      '`get` returns the index of the partner. If the partner is at index 0, the `if` sees 0 and treats it as false, so the code misses the pair. `has` asks only whether the key exists. For a missing key, `get` returns `undefined`, not an error.',
    solution: 'Hash map',
  },
  {
    question: 'Follow-up: you sort the array and move two pointers inward from the ends. What is the main problem here?',
    difficulty: 'Hard',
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
