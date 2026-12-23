import type { QuizQuestion } from '../types/quiz';

export const kthLargestElementInAnArray: QuizQuestion[] = [
  {
    question: 'The array has 7 numbers and `k = 2`. At which index is the answer in increasing sorted order?',
    difficulty: 'Easy',
    answers: ['5', '2', '6', '4'],
    correct: 0,
    explanation:
      'The largest number is at the last index, 6. The 2nd largest is one step before it, at 5. In general the index is `n - k`, here 7 - 2.',
    solution: 'Quickselect',
  },
  {
    question: 'Why does this solution use a min-heap when it looks for a large value?',
    difficulty: 'Easy',
    answers: [
      'The top is then the largest value of the array',
      'The top is the smallest kept value, the one to drop',
      'A max-heap cannot store the same value twice',
      'A min-heap keeps all of its values in sorted order',
    ],
    correct: 1,
    explanation:
      'The heap keeps the k largest values so far. When it holds one too many, the smallest must go, and a min-heap has it on top. At the end the same top is the k-th largest.',
    solution: 'Min-heap of size k',
  },
  {
    question: 'What is always true after one partition round?',
    difficulty: 'Medium',
    answers: [
      'The values before the pivot are sorted',
      'The pivot is in the middle of the range',
      'The target is somewhere before the pivot',
      'The pivot is at its final sorted index',
    ],
    correct: 3,
    explanation:
      'Values up to the pivot are before it, and larger values are after it. So the pivot is where it would be after a full sort. The two sides are not sorted yet, and one side may be much longer.',
    solution: 'Quickselect',
  },
  {
    question: 'Quicksort also partitions, but takes O(n log n) on average. Why does quickselect take only O(n)?',
    difficulty: 'Medium',
    answers: [
      'It never swaps any two values',
      'It continues with one side only',
      'It picks the median as its pivot',
      'It uses extra memory to skip values',
    ],
    correct: 1,
    explanation:
      'On average the range shrinks by a constant factor each round. If it halves, the work is n + n/2 + n/4 + …, which is less than 2n. Quicksort must handle both sides, so each level costs about n.',
    solution: 'Quickselect',
  },
  {
    question: 'When is the heap a better choice than quickselect?',
    difficulty: 'Medium',
    answers: [
      'When all the numbers are in memory and may be moved',
      'When the average time matters more than the memory used',
      'When the numbers arrive one by one and do not fit in memory',
      'When k is about half of n and the array is in random order',
    ],
    correct: 2,
    explanation:
      'The heap needs only k values in memory and reads each number once. Quickselect needs the whole array, because it swaps values in place. For an array in memory, quickselect is faster on average.',
  },
  {
    question: 'The pivot is always the last number of the range. Which input needs the most partition rounds?',
    difficulty: 'Hard',
    answers: [
      '`[1, 2, 3, 4, 5, 6]` with `k = 1`',
      '`[6, 5, 4, 3, 2, 1]` with `k = 6`',
      '`[1, 3, 2, 6, 5, 4]` with `k = 3`',
      '`[1, 2, 3, 4, 5, 6]` with `k = 6`',
    ],
    correct: 3,
    explanation:
      'The target is index 0, but each pivot is the largest number left. So each round removes only one number, and it takes 6 rounds. This is the O(n²) case. In the other three inputs, the first pivot already lands on the target.',
    solution: 'Quickselect',
  },
  {
    question: 'All the numbers are different. How can you make the O(n²) case very unlikely for every input?',
    difficulty: 'Hard',
    answers: [
      'Swap a random number of the range to the end first',
      'Use the first number of the range as the pivot',
      'Change `<=` to `<` in the partition loop',
      'Continue with the larger side in each round',
    ],
    correct: 0,
    explanation:
      'With a random pivot, no fixed order of different numbers is always bad. The expected time is O(n). A fixed position, first or last, still fails on some sorted input. Many equal numbers need a three-way partition too.',
    solution: 'Quickselect',
  },
];
