import type { QuizQuestion } from '../types/quiz';

export const binarySearch: QuizQuestion[] = [
  {
    question: 'Why must `nums` be sorted for binary search to work?',
    difficulty: 'Easy',
    answers: [
      'So that the middle index is always a whole number',
      'So that the target is always in the array',
      'So that no number appears more than once',
      'So that one comparison can rule out half the range',
    ],
    correct: 3,
    explanation:
      'If `nums[m]` is smaller than the target, everything left of `m` is smaller too. In an unsorted array, the target could still be on that side.',
    solution: 'Binary search',
  },
  {
    question: 'The array has 1,000,000 numbers. About how many steps does binary search need at most?',
    difficulty: 'Easy',
    answers: ['20', '1,000', '500,000', '100'],
    correct: 0,
    explanation:
      'Each step cuts the range in half. 2²⁰ is a little more than 1,000,000, so 20 steps are enough. A linear scan may need 1,000,000 steps.',
    solution: 'Binary search',
  },
  {
    question: 'When is the linear scan a better choice than binary search?',
    difficulty: 'Medium',
    answers: [
      'The array is sorted from high to low',
      'The array is not sorted, and you search it once',
      'The array is sorted, and you search it many times',
      'The array is sorted, and the target is often missing',
    ],
    correct: 1,
    explanation:
      'Sorting first costs O(n log n), which is more than one O(n) scan. If you search many times, sorting can pay off. An array sorted from high to low still works with binary search if you flip the comparison.',
  },
  {
    question: 'You change `l <= r` to `l < r`. Which input now gives a wrong result?',
    difficulty: 'Medium',
    answers: ['`nums = []`, `target = 5`', '`nums = [1, 2]`, `target = 1`', '`nums = [5]`, `target = 5`', '`nums = [5]`, `target = 3`'],
    correct: 2,
    explanation:
      'With one number, `l` and `r` are both 0. The loop does not run, so the code returns -1 and never looks at the 5. For `[1, 2]`, the first middle is index 0, so 1 is still found.',
    solution: 'Binary search',
  },
  {
    question: 'What can happen if you write `l = m` and not `l = m + 1`?',
    difficulty: 'Medium',
    answers: [
      'The code may read past the array',
      'The code may return a wrong index',
      'The loop may skip the target',
      'The loop may never end',
    ],
    correct: 3,
    explanation:
      'Take `nums = [1, 3]` and `target = 3`. The middle is index 0, and 1 is too small, so `l` becomes 0 again. Nothing changes, and the loop repeats forever. `m` is already checked, so it is safe to leave it out.',
    solution: 'Binary search',
  },
  {
    question: 'The target is not in the array. Where is `l` when the loop ends?',
    difficulty: 'Hard',
    answers: [
      'At the middle index that was checked last',
      'At the end of the array in every case',
      'At the last number that is smaller than the target',
      'At the index where the target would be inserted',
    ],
    correct: 3,
    explanation:
      'Everything left of `l` is smaller than the target, and everything right of `r` is bigger. For `[-1, 0, 2, 4, 6, 8]` and 3, the loop ends with `l = 3` and `r = 2`. So `r` is at the last smaller number.',
    solution: 'Binary search',
  },
  {
    question: 'Follow-up: in Java or C++, `(l + r) / 2` can be a bug. Why?',
    difficulty: 'Hard',
    answers: [
      '`m` is always rounded up toward `r`',
      '`l + r` can be too big for an `int`',
      '`l + r` can be odd, and then the target is skipped',
      '`m` can be a fraction and not an index',
    ],
    correct: 1,
    explanation:
      'An `int` has a largest value of about 2.1 billion. For a huge array, the sum can pass it and turn negative. `l + (r - l) / 2` gives the same middle and avoids this.',
    solution: 'Binary search',
  },
];
