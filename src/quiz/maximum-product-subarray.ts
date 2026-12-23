import type { QuizQuestion } from '../types/quiz';

export const maximumProductSubarray: QuizQuestion[] = [
  {
    question: 'In the brute force, what does `product` hold inside the inner loop?',
    difficulty: 'Easy',
    answers: [
      'The product of `nums[0]` to `nums[j]`',
      'The product of only `nums[i]` and `nums[j]`',
      'The largest product found so far',
      'The product of `nums[i]` to `nums[j]`',
    ],
    correct: 3,
    explanation:
      '`product` starts at 1 for each new `i`. The inner loop multiplies in one more number each time. So the code does not need a third loop to compute each product.',
    solution: 'Brute force',
  },
  {
    question: 'How do the two solutions compare?',
    difficulty: 'Easy',
    answers: [
      'O(n²) and O(n) time, with O(1) and O(n) space',
      'O(n²) and O(n) time, both with O(1) space',
      'O(n³) and O(n) time, both with O(1) space',
      'O(n²) and O(n log n) time, both with O(1) space',
    ],
    correct: 1,
    explanation: 'The brute force tries each start and each end. Tracking the max and min needs one pass. Both keep only a few variables.',
  },
  {
    question: 'Why does the fast solution also keep `lo`, the smallest product?',
    difficulty: 'Medium',
    answers: [
      'It is returned when all the numbers are negative',
      'It is needed to skip over the zeros in the array',
      'A negative number can turn it into the largest product',
      'It shows where the best subarray begins',
    ],
    correct: 2,
    explanation:
      'In `[2, -5, 3, -4]`, the smallest product after the 3 is -30. Multiplied by -4 it becomes 120, which is the answer. If you kept only the maximum, you would lose the -30.',
    solution: 'Track max and min',
  },
  {
    question: '`hi` is the largest of `x`, `a` and `b`. What does it mean when `x` itself wins?',
    difficulty: 'Medium',
    answers: [
      'The best subarray ending here starts at `x`',
      'The best subarray of the whole array is `x`',
      'The number `x` must be larger than `best`',
      'The number `x` is left out of the subarray',
    ],
    correct: 0,
    explanation:
      'Neither way to extend an earlier subarray gives a larger product. So it is better to start again at `x`. This happens for example after a 0, when `x` is positive.',
    solution: 'Track max and min',
  },
  {
    question: 'Suppose `best` started at 0 instead of `nums[0]`. Which input would give a wrong answer?',
    difficulty: 'Medium',
    answers: ['`[0, -2]`', '`[2, -5, 3, -4]`', '`[-2, -1]`', '`[-3]`'],
    correct: 3,
    explanation:
      'The subarray cannot be empty, so the answer for `[-3]` is -3. Starting at 0 would return 0, a product that does not exist. The other inputs have a best product of 0 or more.',
  },
  {
    question: 'Why does the code save `a` and `b` before it changes `hi`?',
    difficulty: 'Hard',
    answers: [
      'Otherwise the largest and smallest values would always be equal',
      'Otherwise `lo` would use the new `hi`, which already includes `x`',
      'Otherwise `best` would be compared with the old `hi`',
      'Otherwise `hi` would use the new `lo`, which already includes `x`',
    ],
    correct: 1,
    explanation:
      '`lo` must be computed from the old `hi`. With the new one, `x` is multiplied in twice. For `[-1, -2, -3]`, that bug returns 12, but the right answer is 6.',
    solution: 'Track max and min',
  },
  {
    question: 'An array of integers has no zeros and an even number of negatives. Which subarray has the largest product?',
    difficulty: 'Hard',
    answers: [
      'The whole array',
      'The longest part without negatives',
      'The part between the first and last negative',
      'It cannot be known without checking each one',
    ],
    correct: 0,
    explanation:
      'An even number of negatives gives a positive product. Each integer has a size of at least 1, so taking more numbers never makes the product smaller in size. With an odd number of negatives and at least two numbers, you must cut off one end, up to and including a negative.',
  },
];
