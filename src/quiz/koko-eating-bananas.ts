import type { QuizQuestion } from '../types/quiz';

export const kokoEatingBananas: QuizQuestion[] = [
  {
    question: 'Why does the code round `p / k` up?',
    difficulty: 'Easy',
    answers: [
      'An hour that is only partly used still counts as an hour',
      'Koko must eat at least one banana every hour',
      'Bananas left in a pile move to the next pile',
      'The speed `k` must be a whole number',
    ],
    correct: 0,
    explanation:
      'With 10 bananas and `k = 4`, Koko eats 4, 4 and 2. The last hour counts in full, because she does not start another pile. So the pile takes 3 hours, not 2.5.',
  },
  {
    question: 'Why can the search stop at `max(piles)` as the highest speed?',
    difficulty: 'Easy',
    answers: [
      'Koko cannot eat more than one pile in total at that speed',
      'The answer is always the size of one of the piles',
      '`h` can never be bigger than the largest pile',
      'Each pile already takes one hour, so more speed cannot help',
    ],
    correct: 3,
    explanation:
      'At this speed, the total is one hour for each pile. No speed can go below that, because Koko eats from only one pile in an hour. The answer is often no pile size: for `piles = [10]` and `h = 3`, it is 4.',
    solution: 'Binary search',
  },
  {
    question: '`piles` is not sorted. Why does binary search work here?',
    difficulty: 'Medium',
    answers: [
      'If one speed is fast enough, all lower speeds are too',
      'Exactly one speed is fast enough for the limit `h`',
      'If one speed is fast enough, all higher speeds are too',
      'The order of the piles is fixed by the time limit',
    ],
    correct: 2,
    explanation:
      'The code searches the speeds, not the piles. The speeds go from "too slow" to "fast enough" and never back. So one test tells which half to drop.',
    solution: 'Binary search',
  },
  {
    question: 'A speed `k` is fast enough. Why does the code still go on with `r = k - 1`?',
    difficulty: 'Medium',
    answers: [
      'A higher speed may give fewer hours',
      'Each speed from 1 to `k` must be tested',
      'A lower speed may be fast enough too',
      'The speed `k` must be tested a second time',
    ],
    correct: 2,
    explanation:
      'We need the lowest speed that works, not just any speed that works. The code saves `k` in `res` and then looks at lower speeds. If none of them works, `res` still holds the answer.',
    solution: 'Binary search',
  },
  {
    question: 'For `piles = [1, 4, 3, 2]` and `h = 9`, which speeds does the code test, in order?',
    difficulty: 'Medium',
    answers: ['2, then 1', '1, then 2', '4, then 2, then 1', '2, then 3'],
    correct: 0,
    explanation:
      'The range is 1 to 4, so the first middle is 2. It takes 1 + 2 + 2 + 1 = 6 hours, which is enough. Then the range is 1 to 1. Speed 1 takes 10 hours, which is too slow. So the answer is 2.',
    solution: 'Binary search',
  },
  {
    question: 'There is one pile of 1,000,000,000 bananas, and `h = 2`. About how many speeds does each solution test?',
    difficulty: 'Hard',
    answers: [
      '2 for the first, 1 for binary search',
      '1,000,000,000 for the first, 30 for binary search',
      '500,000,000 for the first, 1,000 for binary search',
      '500,000,000 for the first, 30 for binary search',
    ],
    correct: 3,
    explanation:
      'The answer is 500,000,000, and the first solution tests every speed up to it. Binary search halves a range of 1,000,000,000 speeds, which takes about 30 steps. The size of the piles matters here, not their number.',
  },
  {
    question: 'Suppose `h` is smaller than the number of piles. What do the two solutions do?',
    difficulty: 'Hard',
    answers: [
      'The first returns `max(piles)`, and binary search never stops',
      'The first never stops, and binary search returns `max(piles)`',
      'Both of them run forever',
      'Both of them return `max(piles)`',
    ],
    correct: 1,
    explanation:
      'Each pile takes at least one hour, so no speed can work. The first solution has no upper limit, so it tries higher speeds forever. Binary search finds no speed, so `res` keeps its first value. The problem promises that `h` is at least the number of piles, so this input never comes.',
  },
];
