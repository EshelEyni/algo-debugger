import type { QuizQuestion } from '../types/quiz';

export const insertInterval: QuizQuestion[] = [
  {
    question: 'Which intervals does the first `while` loop copy?',
    difficulty: 'Easy',
    answers: [
      'Those that start before the new interval starts',
      'Those that end completely before the new interval starts',
      'Those that start after the new interval ends',
      'Those that end after the new interval starts',
    ],
    correct: 1,
    explanation:
      'The condition is `intervals[i][1] < start`. Such an interval lies fully to the left, so it cannot overlap. An interval can start earlier and still overlap, like `[1, 5]` with the new interval `[3, 8]`.',
    solution: 'One pass',
  },
  {
    question: 'Why does this solution not need a sort?',
    difficulty: 'Easy',
    answers: [
      'The intervals in the input all have the same size',
      'The last loop puts the intervals in order',
      'The new interval always goes at the end',
      'The given intervals are already in order',
    ],
    correct: 3,
    explanation:
      'The input is sorted by start. The code keeps this order: first the left part, then the merged interval, then the right part. So one pass is enough, in O(n) time.',
    solution: 'One pass',
  },
  {
    question: 'What do both solutions return when `intervals` is empty?',
    difficulty: 'Easy',
    answers: [
      'A list with only the new interval',
      'An empty list with no intervals',
      'The new interval, not in a list',
      'An error from reading index 0',
    ],
    correct: 0,
    explanation:
      'There is nothing to copy or merge. In the one-pass solution, no `while` loop runs, and the code still adds `[start, end]`. In the other solution, the new interval is the only one in the sorted list.',
  },
  {
    question: 'What is the result for `intervals = [[1, 2], [4, 6], [8, 10], [12, 15]]` and `newInterval = [5, 9]`?',
    difficulty: 'Medium',
    answers: [
      '`[[1, 2], [4, 9], [12, 15]]`',
      '`[[1, 2], [5, 10], [12, 15]]`',
      '`[[1, 2], [4, 10], [12, 15]]`',
      '`[[1, 2], [4, 6], [5, 10], [12, 15]]`',
    ],
    correct: 2,
    explanation:
      '`[1, 2]` is copied first. `[4, 6]` overlaps, so `start` becomes 4. `[8, 10]` overlaps too, so `end` becomes 10. `[12, 15]` starts after 10, so it is copied as it is.',
    solution: 'One pass',
  },
  {
    question: 'In the second loop, you change `<= end` to `< end`. Which case now gives a different result?',
    difficulty: 'Medium',
    answers: [
      'An interval that ends exactly where the new one starts',
      'An interval that lies fully inside the new one',
      'An interval that starts exactly where the new one ends',
      'An interval that starts at the same point as the new one',
    ],
    correct: 2,
    explanation:
      'Take `[[3, 5]]` and the new interval `[1, 3]`. With `<=`, they merge to `[1, 5]`. With `<`, they stay apart. An interval that ends at the new start, like `[1, 3]` with `[3, 5]`, starts before the new end. So it still merges.',
    solution: 'One pass',
  },
  {
    question: 'For a new result, the code builds a fresh pair from `start` and `end`. Why not add the interval object from the input?',
    difficulty: 'Hard',
    answers: [
      'Stretching it later would change the input',
      'It would be sorted a second time in the loop',
      'It would hold only the start and not the end',
      'Comparing it with the last result would fail',
    ],
    correct: 0,
    explanation:
      "The code later writes a new end into the last result. If that were the same object as in the input, the caller's interval would change too. Copying the outer list does not help, because the copy still points to the same inner pairs.",
    solution: 'Add, sort and merge',
  },
  {
    question: 'Follow-up: you find the place of the new interval with binary search. What is the time to return the new list?',
    difficulty: 'Hard',
    answers: [
      'Still O(n), since binary search needs a sort first',
      'O(log n), since we no longer visit each interval',
      'O(log n), since at most two intervals can overlap',
      'Still O(n), since we copy the other intervals',
    ],
    correct: 3,
    explanation:
      'Binary search finds the place in O(log n). But the result is a new list, and copying up to `n` intervals takes O(n). The new interval can also overlap many others, not just two.',
    solution: 'One pass',
  },
];
