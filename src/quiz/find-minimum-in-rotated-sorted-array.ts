import type { QuizQuestion } from '../types/quiz';

export const findMinimumInRotatedSortedArray: QuizQuestion[] = [
  {
    question: 'What do we know if `nums[m] > nums[r]`?',
    difficulty: 'Easy',
    answers: [
      'The minimum is to the right of `m`',
      'The array is not rotated',
      'The minimum is at index `m`',
      'The minimum is to the left of `m`',
    ],
    correct: 0,
    explanation:
      'In a sorted part, the right end is never smaller. So the numbers must drop somewhere after `m`. The number after that drop is the minimum. For `[3, 4, 5, 6, 1, 2]`, the 5 is bigger than the 2, so we go right.',
    solution: 'Binary search',
  },
  {
    question: 'What does binary search improve over the linear scan?',
    difficulty: 'Easy',
    answers: [
      'The time stays O(n), and the space drops to O(1)',
      'The time drops to O(log n), and the space grows to O(n)',
      'The time drops to O(1), and the space stays O(1)',
      'The time drops to O(log n), and the space stays O(1)',
    ],
    correct: 3,
    explanation: 'Each step drops about half of the range, so O(log n) steps are enough. Both solutions use only a few variables.',
  },
  {
    question: 'Why does the code set `r = m` and not `r = m - 1`?',
    difficulty: 'Medium',
    answers: [
      '`m - 1` would make the loop run forever',
      '`nums[m]` may be equal to the target',
      '`nums[m]` may be the minimum itself',
      '`m - 1` may be smaller than `l`',
    ],
    correct: 2,
    explanation:
      'For `[3, 1, 2]`, the middle is the 1. It is not bigger than the 2, so the code goes left. With `r = m - 1`, the 1 would be dropped and the code would return 3.',
    solution: 'Binary search',
  },
  {
    question: 'How does the code handle an array that is not rotated, like `[4, 5, 6, 7]`?',
    difficulty: 'Medium',
    answers: [
      'The first comparison sees it and returns at once',
      '`r` moves left until it reaches index 0',
      'It must read all the numbers, as the scan does',
      '`l` moves right until it reaches the last index',
    ],
    correct: 1,
    explanation:
      'The middle is never bigger than `nums[r]`, so the code always goes left. It ends at index 0 and returns 4. No special case is needed, and it still takes O(log n) steps.',
    solution: 'Binary search',
  },
  {
    question: 'You change `while (l < r)` to `while (l <= r)`. What happens?',
    difficulty: 'Medium',
    answers: [
      'The loop reads one place past the end of the array',
      'The loop never ends once `l` and `r` are equal',
      'The loop skips the minimum and returns the next number',
      'The loop runs one more time, and the result is the same',
    ],
    correct: 1,
    explanation:
      'When `l` equals `r`, the middle is the same index. The code then sets `r = m`, which changes nothing. So the loop repeats forever. With `l < r`, it stops as soon as one index is left.',
    solution: 'Binary search',
  },
  {
    question: 'You compare with the left end: if `nums[m] >= nums[l]`, go right with `l = m + 1`, otherwise `r = m`. Which array now gives a wrong result?',
    difficulty: 'Hard',
    answers: ['`[2, 3, 1]`', '`[2, 1]`', '`[1, 2, 3]`', '`[3, 1, 2]`'],
    correct: 2,
    explanation:
      'In `[1, 2, 3]`, the middle 2 is bigger than the 1, so the code goes right and returns 3. A big middle says nothing here: the minimum is at the left end if the range is not rotated. The right end gives a clear answer in both cases.',
    solution: 'Binary search',
  },
  {
    question: 'Follow-up: numbers may repeat, and `nums[m]` equals `nums[r]`. Why is this a problem?',
    difficulty: 'Hard',
    answers: [
      'The minimum can be on either side of `m`',
      'The minimum must be at index `m` or `r`',
      'The minimum may appear more than once',
      'The array can no longer be rotated',
    ],
    correct: 0,
    explanation:
      'In `[3, 1, 3, 3, 3]` the 1 is left of the middle. In `[3, 3, 3, 1, 3]` it is right of it. Both times the code compares 3 with 3. A safe step is `r = r - 1`, but then the worst case is O(n).',
    solution: 'Binary search',
  },
];
