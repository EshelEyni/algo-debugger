import type { QuizQuestion } from '../types/quiz';

export const slidingWindowMaximum: QuizQuestion[] = [
  {
    question: 'What is the time complexity of the brute force solution?',
    difficulty: 'Easy',
    answers: ['O(n · k)', 'O(n + k)', 'O(n log k)', 'O(k²)'],
    correct: 0,
    explanation: 'There are n - k + 1 windows, and the code reads all k numbers in each one. When k is about n/2, this is O(n²).',
    solution: 'Brute force',
  },
  {
    question: 'What is always at the front of the deque when the code records a result?',
    difficulty: 'Easy',
    answers: [
      'The index of the first number in the window',
      'The index of the largest number in the window',
      'The largest number that was seen so far',
      'The index of the newest number in the window',
    ],
    correct: 1,
    explanation:
      'The values in the deque never rise from front to back, so the front is the largest. The deque holds indexes, so the code reads `nums[dq[0]]`. A number that has left the window is removed.',
    solution: 'Monotonic deque',
  },
  {
    question: 'A new number comes in, and the code pops smaller numbers from the back. Why can they never be a maximum again?',
    difficulty: 'Medium',
    answers: [
      'The smaller numbers have already left the window',
      'The smaller numbers were already recorded as results',
      'The new number is the largest one in the whole array',
      'The new number is bigger and stays in the window longer',
    ],
    correct: 3,
    explanation:
      'The older numbers leave the window first. As long as they are in it, the new, bigger number is in it too. So they can never win. The new number only has to beat those it pops, not the whole array.',
    solution: 'Monotonic deque',
  },
  {
    question: 'Why does the deque store indexes and not the numbers themselves?',
    difficulty: 'Medium',
    answers: [
      'To keep the numbers in sorted order',
      'To use less memory than the numbers do',
      'To see when the front has left the window',
      'To allow negative numbers in the array',
    ],
    correct: 2,
    explanation:
      'The check `dq[0] <= r - k` needs the position of the front. A value alone does not tell you where it stands. And from the index you can always get the value with `nums[i]`.',
    solution: 'Monotonic deque',
  },
  {
    question: '`nums = [1, 2, 1, 0, 4, 2, 6]` and `k = 3`. Which indexes are in the deque after the step `r = 3`?',
    difficulty: 'Medium',
    answers: ['`[1, 2, 3]`', '`[1]`', '`[2, 3]`', '`[0, 1, 2, 3]`'],
    correct: 0,
    explanation:
      'The 2 at index 1 pops the 1 at index 0. Then 1 and 0 are smaller, so they go to the back. The values are 2, 1, 0. Index 1 is still in the window, which covers indexes 1 to 3.',
    solution: 'Monotonic deque',
  },
  {
    question: 'You change the pop condition from `<` to `<=`, so equal numbers are popped too. What happens?',
    difficulty: 'Hard',
    answers: [
      'The results become too small when the maximum repeats',
      'The deque can become empty before a result is recorded',
      'The results stay the same, as the newer copy stays longer',
      'The time grows to O(n · k) when many numbers are equal',
    ],
    correct: 2,
    explanation:
      'Take `[5, 5]`. The second 5 replaces the first one. It has the same value and leaves the window later, so nothing is lost. The code pushes the new index right after the pops, so the deque is never empty.',
    solution: 'Monotonic deque',
  },
  {
    question: 'The code removes an old index from the front with an `if`. Why does it not need a `while`?',
    difficulty: 'Hard',
    answers: [
      'The pops at the back already remove all of the old indexes',
      'The front index is always the newest one in the deque',
      'The deque never holds more than one index at a time',
      'The window moves by one, so at most one index gets too old',
    ],
    correct: 3,
    explanation:
      'After each step, every index in the deque is inside the window. The next step pushes only one index out of the window. So at most one entry can be too old, and it is at the front, because the indexes go up.',
    solution: 'Monotonic deque',
  },
];
