import type { QuizQuestion } from '../types/quiz';

export const searchInRotatedSortedArray: QuizQuestion[] = [
  {
    question: 'What is the pivot in this solution?',
    difficulty: 'Easy',
    answers: [
      'The middle index of the array',
      'The index of the target',
      'The index of the largest number',
      'The index of the smallest number',
    ],
    correct: 3,
    explanation:
      'The smallest number is where the sorted order starts again. So the array has two sorted parts: from the pivot to the end, and from index 0 to just before the pivot.',
    solution: 'Pivot, then search',
  },
  {
    question: 'This solution runs two binary searches. What is the total time?',
    difficulty: 'Easy',
    answers: ['O(n log n)', 'O(log² n)', 'O(log n)', 'O(n)'],
    correct: 2,
    explanation:
      'The searches run one after the other, so their times add up: O(log n) + O(log n) is still O(log n). It would be O(log² n) only if one search ran inside each step of the other.',
    solution: 'Pivot, then search',
  },
  {
    question: 'For `nums = [3, 4, 5, 6, 1, 2]` and `target = 5`, which indexes does the second search start with?',
    difficulty: 'Medium',
    answers: ['0 to 5', '4 to 5', '0 to 4', '0 to 3'],
    correct: 3,
    explanation:
      'The pivot is index 4, where the 1 is. The right part holds the numbers 1 to 2, and 5 is not between them. So the code searches the left part, from 0 to `pivot - 1`.',
    solution: 'Pivot, then search',
  },
  {
    question: 'What do we know if `nums[l] <= nums[m]`?',
    difficulty: 'Medium',
    answers: [
      'The right half `m..r` is not sorted',
      'The left half `l..m` is sorted',
      'The smallest number is right of `m`',
      'The target is in the left half',
    ],
    correct: 1,
    explanation:
      'If the numbers dropped inside `l..m`, `nums[m]` would be smaller than `nums[l]`. The right half may be sorted too, as in `[1, 2, 3, 4, 5]`. Whether the target is on the left needs a second check.',
    solution: 'One binary search',
  },
  {
    question: 'The left half is sorted, and `target < nums[m]`. Why must the code also check `target >= nums[l]`?',
    difficulty: 'Medium',
    answers: [
      'Numbers smaller than `nums[l]` can only be on the right',
      'The target may be equal to the number at `nums[m]`',
      '`l` may already be to the right of `r`',
      'The left half may contain the same number twice',
    ],
    correct: 0,
    explanation:
      'Take `[3, 4, 5, 6, 1, 2]` and `target = 1`. The middle is 5, and 1 is smaller. But the left half starts at 3, so the 1 is not there. The code must go right.',
    solution: 'One binary search',
  },
  {
    question: 'Why is at least one half always sorted?',
    difficulty: 'Hard',
    answers: [
      'The numbers drop at only one place, so one half has no drop',
      'The middle is always the smallest or the largest number',
      'The array is never rotated by more than half of its length',
      'The two halves always have the same number of items',
    ],
    correct: 0,
    explanation:
      'A rotated sorted array goes up, drops once, and goes up again. The drop is in one of the halves, or right at their border, or there is none. The other half goes up all the way.',
    solution: 'One binary search',
  },
  {
    question: 'You change `nums[l] <= nums[m]` to `nums[l] < nums[m]`. Which search now fails?',
    difficulty: 'Hard',
    answers: ['`[3, 1]` with target 3', '`[1, 3]` with target 3', '`[5]` with target 5', '`[3, 1]` with target 1'],
    correct: 3,
    explanation:
      'With two numbers, `l` and `m` are the same index. The left half is one number, so it is sorted. But 3 < 3 is false, so the code treats the right half `[3, 1]` as sorted. It goes left and returns -1.',
    solution: 'One binary search',
  },
];
