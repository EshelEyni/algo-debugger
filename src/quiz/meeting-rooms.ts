import type { QuizQuestion } from '../types/quiz';

export const meetingRooms: QuizQuestion[] = [
  {
    question: 'Why does the inner loop start at `i + 1`?',
    difficulty: 'Easy',
    answers: [
      'So that meetings are checked in time order',
      'So that each pair is checked only once',
      'So that the last meeting is left out',
      'So that only neighbors are compared',
    ],
    correct: 1,
    explanation:
      'Overlap works both ways: if `a` overlaps `b`, then `b` overlaps `a`. So one check per pair is enough. It also keeps a meeting from being compared with itself.',
    solution: 'Brute force',
  },
  {
    question: 'What do both solutions return when there is only one meeting?',
    difficulty: 'Easy',
    answers: [
      '`false`, since at least two are needed',
      '`false`, since it overlaps with itself',
      'An error, since there is no previous one',
      '`true`, since there is no pair to compare',
    ],
    correct: 3,
    explanation:
      'One meeting cannot overlap anything. In the brute force, the inner loop never runs. In the sorted solution, the loop starts at index 1, so it does not run either.',
  },
  {
    question: 'You change `<` to `<=` in the comparison. What changes?',
    difficulty: 'Medium',
    answers: [
      'Meetings with the same start no longer count as an overlap',
      'Meetings that lie inside another one are now missed',
      'Meetings right after each other now count as an overlap',
      'Nothing changes, since the meetings are sorted by start',
    ],
    correct: 2,
    explanation:
      'For `[1, 5]` and `[5, 10]`, the check `5 <= 5` is true, so the code returns `false`. But a meeting that ends at 5 does not overlap one that starts at 5. So the code needs `<`.',
    solution: 'Sort by start',
  },
  {
    question: 'You keep only the second half of the check, `b[0] < a[1]`. Which input now gives a wrong result?',
    difficulty: 'Medium',
    answers: ['`[[1, 5], [10, 12]]`', '`[[10, 12], [1, 5]]`', '`[[1, 5], [4, 6]]`', '`[[1, 9], [2, 3]]`'],
    correct: 1,
    explanation:
      'Here `a` is `[10, 12]` and `b` is `[1, 5]`. `1 < 12` is true, so the code returns `false`, but the meetings are far apart. The first half, `a[0] < b[1]`, catches this. If the list is sorted by start, one half is enough.',
    solution: 'Brute force',
  },
  {
    question: 'After the sort, why is it enough to compare each meeting with the one just before it?',
    difficulty: 'Medium',
    answers: [
      'If any two meetings overlap, two neighbors also overlap',
      'If two meetings overlap, they must have the same start',
      'Meetings that are not neighbors can never overlap',
      'The meeting just before is always the longest one so far',
    ],
    correct: 0,
    explanation:
      'Suppose meeting `i` runs into a later meeting `j`. The next meeting after `i` starts no later than `j` does, so it starts before `i` ends. So `i` overlaps its neighbor. Meetings further apart can overlap, but then the code has already found a pair.',
    solution: 'Sort by start',
  },
  {
    question: 'Follow-up: you must count all pairs of meetings that overlap. Is it enough to compare neighbors after the sort?',
    difficulty: 'Hard',
    answers: [
      'No, the sort changes which meetings overlap',
      'Yes, since each overlap is between neighbors',
      'No, a long meeting can overlap many later ones',
      'Yes, if meetings with equal starts are sorted by end',
    ],
    correct: 2,
    explanation:
      'In `[0, 30]`, `[5, 10]`, `[15, 20]`, the first meeting overlaps both others. But `[15, 20]` is not its neighbor, so that pair is missed. Neighbors tell us if there is any overlap, not how many there are.',
    solution: 'Sort by start',
  },
  {
    question: 'Follow-up: you have a sorted calendar with no overlaps. New meetings come one at a time. Which check is right and takes O(log n)?',
    difficulty: 'Hard',
    answers: [
      'Find its place with binary search, and check only the next one',
      'Compare the new meeting with only the last one in the calendar',
      'Compare the new meeting with only the longest one in the calendar',
      'Find its place with binary search, and check both neighbors',
    ],
    correct: 3,
    explanation:
      'The calendar has no overlaps, so only the meetings just before and just after the new one can touch it. Binary search finds the place in O(log n). If you check only the next one, you miss an earlier meeting that is still running.',
  },
];
