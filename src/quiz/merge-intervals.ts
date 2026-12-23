import type { QuizQuestion } from '../types/quiz';

export const mergeIntervals: QuizQuestion[] = [
  {
    question: 'What does sorting by start give us?',
    difficulty: 'Easy',
    answers: [
      'We need to compare each interval only with the first result',
      'We need to compare each interval only with the last result',
      'Intervals that overlap always have the same start',
      'Intervals that overlap always become equal in size',
    ],
    correct: 1,
    explanation:
      'Later intervals never start earlier. The results so far do not overlap, so all of them end before the last one starts. If an interval misses the last result, it misses the earlier ones too.',
    solution: 'Sort and sweep',
  },
  {
    question: 'You change `start <= last[1]` (`res[-1][1]` in Python) to use `<`. What is the result for `[[1, 2], [2, 3]]`?',
    difficulty: 'Easy',
    answers: ['`[[1, 2], [2, 3]]`', '`[[1, 3]]`', '`[[2, 3]]`', '`[[1, 2]]`'],
    correct: 0,
    explanation:
      'The second interval starts at 2, and the last result ends at 2. The check `2 < 2` is false, so they stay apart. In this problem, intervals that touch must merge, so `<=` is right.',
    solution: 'Sort and sweep',
  },
  {
    question: 'In the merge step, you set the last end to `end`, without the max. Which input now gives a wrong result?',
    difficulty: 'Medium',
    answers: ['`[[1, 4], [2, 6]]`', '`[[1, 3], [3, 5]]`', '`[[1, 9], [2, 3]]`', '`[[1, 2], [4, 5]]`'],
    correct: 2,
    explanation:
      '`[2, 3]` lies inside `[1, 9]`. Without the max, the end would shrink from 9 to 3, and the result would be `[[1, 3]]`. Sorting by start says nothing about the ends, so the later interval may end first.',
    solution: 'Sort and sweep',
  },
  {
    question: 'Why does the code start the search again after each merge?',
    difficulty: 'Medium',
    answers: [
      'The list must be sorted again before the next search',
      'The larger interval may now overlap one it missed before',
      'The two merged intervals are both still in the list',
      'The search can find each pair only in the first round',
    ],
    correct: 1,
    explanation:
      'Take `[1, 2]`, `[4, 5]`, `[2, 4]`. First, `[1, 2]` and `[4, 5]` do not overlap. Then `[1, 2]` merges with `[2, 4]` and becomes `[1, 4]`. Now it does overlap `[4, 5]`.',
    solution: 'Brute force',
  },
  {
    question: 'Why is the time of this solution O(n³)?',
    difficulty: 'Medium',
    answers: [
      'Up to n² merges, each after a search through O(n) intervals',
      'Up to n² pairs, and each single check takes O(n) time',
      'A sort after each merge, for each of the n² pairs',
      'Up to `n` merges, each after a search through O(n²) pairs',
    ],
    correct: 3,
    explanation:
      'Each merge makes the list one shorter, so there are at most `n - 1` merges. Each search can check O(n²) pairs before it finds one. The sort runs only once, at the end.',
    solution: 'Brute force',
  },
  {
    question: 'You sort by end instead of start, and keep the same sweep. What does it return for `[[4, 5], [1, 6]]`?',
    difficulty: 'Hard',
    answers: ['`[[1, 6]]`', '`[[1, 5]]`', '`[[4, 5], [1, 6]]`', '`[[4, 6]]`'],
    correct: 3,
    explanation:
      'Sorted by end, `[4, 5]` comes first. Then `[1, 6]` overlaps it, because 1 is not after 5. The code changes only the end, so the result is `[4, 6]` and the part from 1 to 4 is lost. With a sort by start, the first start is always the smallest.',
    solution: 'Sort and sweep',
  },
  {
    question: 'Follow-up: return only the total length that the intervals cover. How much memory does the sweep need, besides the sorted list?',
    difficulty: 'Hard',
    answers: [
      'O(n), for the list of merged intervals',
      'O(1), for the current start, end and total',
      'O(n), for the points that are already covered',
      'O(log n), for a heap of the open intervals',
    ],
    correct: 1,
    explanation:
      'A new interval can touch only the current merged one. When a gap comes, we add the length of the current one to the total and forget it. So a few variables are enough, and no list of results is needed.',
    solution: 'Sort and sweep',
  },
];
