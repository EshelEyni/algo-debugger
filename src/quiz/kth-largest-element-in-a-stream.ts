import type { QuizQuestion } from '../types/quiz';

export const kthLargestElementInAStream: QuizQuestion[] = [
  {
    question: 'The heap holds k values. What is at its top?',
    difficulty: 'Easy',
    answers: [
      'The largest value of the whole stream',
      'The smallest value of the whole stream',
      'The smallest of the k largest values',
      'The value that was added last',
    ],
    correct: 2,
    explanation:
      'A min-heap keeps its smallest value on top. The heap holds only the k largest values, so the smallest of them is the k-th largest. That is exactly what `add` must return.',
    solution: 'Min-heap of size k',
  },
  {
    question: 'A binary search can find the place for `val` in O(log n). Why does `add` still cost O(n)?',
    difficulty: 'Easy',
    answers: [
      'The whole array is sorted again on each call',
      'Inserting shifts the values after that place',
      'Reading the k-th largest value scans the array',
      'The array is copied before each insert',
    ],
    correct: 1,
    explanation:
      'An array has no free gap in the middle. In the worst case, `val` is the smallest value, and every other value moves one step. Reading the answer is only O(1), because its index is known.',
    solution: 'Sorted array',
  },
  {
    question: '`k = 2` and `nums = [4]`. What does the first call, `add(1)`, return?',
    difficulty: 'Medium',
    answers: ['`4`', '`null`', '`5`', '`1`'],
    correct: 3,
    explanation:
      'The heap starts with only one value, 4. After the push it holds 1 and 4. That is not more than k values, so nothing is popped. The top is 1, the 2nd largest of the two values.',
    solution: 'Min-heap of size k',
  },
  {
    question: 'A popped value never comes back. Why is this safe?',
    difficulty: 'Medium',
    answers: [
      'k values at least as large stay in the heap, and none ever leaves the stream',
      'The popped value is always a duplicate of another value in the heap',
      'The popped value is always the one that has been in the heap longest',
      'The next `add` always brings in a value that is larger than the popped one',
    ],
    correct: 0,
    explanation:
      'When a value is popped, k other values are at least as large. The stream only grows, so those k values stay. The popped value can never be needed as the k-th largest again.',
    solution: 'Min-heap of size k',
  },
  {
    question: 'The constructor gets m starting numbers. What is the tightest worst-case bound for building the heap in this code?',
    difficulty: 'Medium',
    answers: ['O(m)', 'O(m log k)', 'O(m · k)', 'O(k log m)'],
    correct: 1,
    explanation:
      'The code pushes each of the m numbers. The heap never holds more than k + 1 values, so a push or a pop costs O(log k). Together that is O(m log k).',
    solution: 'Min-heap of size k',
  },
  {
    question: 'You change the check to pop when the heap holds k values or more. With `k = 3` and a long stream, what does `add` return?',
    difficulty: 'Hard',
    answers: ['The 3rd largest value', 'The 4th largest value', 'The largest value', 'The 2nd largest value'],
    correct: 3,
    explanation:
      'Now the heap keeps only k - 1 = 2 values after each call. They are the two largest values. The top is the smaller of them, so it is the 2nd largest. With `k = 1`, the heap would even be empty.',
    solution: 'Min-heap of size k',
  },
  {
    question: 'Follow-up: you add `remove(val)`, which takes an old value out of the stream. Why is a heap of size k not enough now?',
    difficulty: 'Hard',
    answers: [
      'A min-heap can only remove its largest value',
      'The heap would need to store negative numbers',
      'A value that was popped earlier may be needed again',
      'The top of the heap is no longer its smallest value',
    ],
    correct: 2,
    explanation:
      'Take `k = 2` and the stream 5, 4, 3. The heap holds 4 and 5, and 3 is gone. If you remove 5, the 2nd largest is 3, but the heap has lost it. You must keep all the values, for example in a balanced search tree.',
  },
];
