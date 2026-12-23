import type { QuizQuestion } from '../types/quiz';

export const findMedianFromDataStream: QuizQuestion[] = [
  {
    question: 'What is at the top of `small`?',
    difficulty: 'Easy',
    answers: [
      'The smallest number of the smaller half',
      'The smallest number of the bigger half',
      'The largest number of the smaller half',
      'The smallest number of the whole stream',
    ],
    correct: 2,
    explanation:
      '`small` is a max-heap, so its largest number is on top. That number sits right at the middle of the stream. This is why the median is always at the tops of the heaps.',
    solution: 'Two heaps',
  },
  {
    question: 'The sorted array holds 6 numbers. Which indexes does `findMedian` read?',
    difficulty: 'Easy',
    answers: ['3 and 4', 'Only 3', '0 and 5', '2 and 3'],
    correct: 3,
    explanation:
      'Half of 6 is 3, so `mid` is 3. For an even count, the two middle values are at `mid - 1` and `mid`. The median is the average of those two.',
    solution: 'Sorted array',
  },
  {
    question: 'Each new number goes into `small`, and then the top of `small` moves to `large`. Why not push the number straight into `large`?',
    difficulty: 'Medium',
    answers: [
      'It may be smaller than a number in `small`',
      'It may already be stored in `large`',
      '`large` may hold more numbers than `small`',
      '`large` accepts only numbers that were popped',
    ],
    correct: 0,
    explanation:
      'Every number in `small` must stay ≤ every number in `large`. Say `small` holds 5 and the new number is 1. Pushing 1 into `large` breaks the rule. Passing through `small` sends the 5 to `large` instead.',
    solution: 'Two heaps',
  },
  {
    question: 'You add 5, 15, 1 and 3, in this order. What does `large` hold after that?',
    difficulty: 'Medium',
    answers: ['1 and 3', '15 and 3', '5 and 15', 'Only 15'],
    correct: 2,
    explanation:
      '`large` holds the bigger half, and `small` holds 1 and 3. The tops are 3 and 5, so the median is (3 + 5) / 2 = 4. The order in which the numbers came does not matter.',
    solution: 'Two heaps',
  },
  {
    question: 'What do you gain by using two heaps and not a sorted array?',
    difficulty: 'Medium',
    answers: ['A faster `findMedian`', 'A faster `addNum`', 'Less memory in total', 'Exact medians for even counts'],
    correct: 1,
    explanation:
      '`addNum` drops from O(n) to O(log n), because the heaps never shift all the numbers. `findMedian` is O(1) in both solutions. Both store all n numbers, and both give exact medians.',
  },
  {
    question: 'You delete the `if` that moves a number back when `large` is bigger. What happens?',
    difficulty: 'Hard',
    answers: [
      'All the numbers end up in `small`',
      'The two heaps still keep equal sizes',
      'The numbers go to the two heaps in turn',
      'All the numbers end up in `large`',
    ],
    correct: 3,
    explanation:
      'Each new number enters `small`, and then the top of `small` leaves for `large`. So `small` is empty after every call. The size check is the only step that ever leaves a number in `small`.',
    solution: 'Two heaps',
  },
  {
    question: 'Follow-up: every number is a whole number from 0 to 100. How can you find the median with a fixed amount of memory?',
    difficulty: 'Hard',
    answers: [
      'Keep a running sum, then divide it by how many numbers came',
      'Count each value, then walk through the counts to the middle',
      'Keep the 101 latest numbers sorted, then read the middle one',
      'Keep the smallest and largest number, then take their average',
    ],
    correct: 1,
    explanation:
      '101 counters describe the whole stream, however long it is. Adding a number is O(1), and finding the median takes at most 101 steps. A running sum gives the mean, which is not the median: for 0, 0, 90 the mean is 30, but the median is 0.',
  },
];
