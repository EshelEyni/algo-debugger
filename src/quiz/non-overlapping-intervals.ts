import type { QuizQuestion } from '../types/quiz';

export const nonOverlappingIntervals: QuizQuestion[] = [
  {
    question: 'What does `dp[i]` hold?',
    difficulty: 'Easy',
    answers: [
      'The fewest intervals we must remove before we reach `i`',
      'The number of intervals that overlap interval `i`',
      'The most intervals we can keep if `i` is the last one kept',
      'The most intervals we can keep if `i` is removed',
    ],
    correct: 2,
    explanation:
      '`dp[i]` starts at 1, for interval `i` alone. Each earlier `j` that ends by the time `i` starts can come before it. The code then takes the best `dp[j] + 1`.',
    solution: 'DP',
  },
  {
    question: 'Why does the code return `n - most`?',
    difficulty: 'Easy',
    answers: [
      'Each interval that we do not keep must be removed',
      'Each interval overlaps at most one other interval',
      'The last interval is always one of those removed',
      'The value `most` counts the intervals that overlap',
    ],
    correct: 0,
    explanation:
      '`most` is the largest number of intervals that can stay together. All others must go. So the most kept means the fewest removed. The code solves the easier question first and then subtracts.',
    solution: 'DP',
  },
  {
    question: 'You sort by start instead of end, and keep the same loop. Which input now gives a wrong result?',
    difficulty: 'Medium',
    answers: ['`[[1, 2], [2, 3], [3, 4]]`', '`[[1, 3], [2, 4], [4, 5]]`', '`[[1, 9], [2, 3], [4, 5]]`', '`[[1, 5], [2, 6], [3, 7]]`'],
    correct: 2,
    explanation:
      'Sorted by start, `[1, 9]` comes first and is kept. It then forces out the other two, so the result is 2. The right answer is 1: remove only `[1, 9]`. An early start does not help if the interval is long.',
    solution: 'Greedy by end',
  },
  {
    question: 'What does the greedy code return for `[[1, 4], [2, 3], [3, 5], [4, 6]]`?',
    difficulty: 'Medium',
    answers: ['1', '3', '0', '2'],
    correct: 3,
    explanation:
      'The order by end is `[2, 3]`, `[1, 4]`, `[3, 5]`, `[4, 6]`. The code keeps `[2, 3]`. `[1, 4]` starts too early, so it goes. `[3, 5]` starts at 3 and stays. `[4, 6]` starts before 5, so it goes too.',
    solution: 'Greedy by end',
  },
  {
    question: 'Before `dp[j] + 1`, the code checks only that `j` ends by the time `i` starts. Why not check the intervals kept before `j` too?',
    difficulty: 'Medium',
    answers: [
      'They may overlap `i`, but this does not change the count',
      'They end before `j` starts, so they cannot overlap `i`',
      'They were already removed when the loop reached `j`',
      'They are compared with `i` after the inner loop ends',
    ],
    correct: 1,
    explanation:
      'The kept intervals form a chain in time order. Each one ends before the next one starts, or at the same moment. If `[1, 2]` and `[3, 4]` are kept and `i` starts at 5, it is enough to look at the 4.',
    solution: 'DP',
  },
  {
    question: 'Two intervals have the same end, and each start is before its end. Does it matter which one comes first in the sort?',
    difficulty: 'Hard',
    answers: [
      'No, at most one can stay, and the kept end is the same',
      'No, the code removes both of them in any order',
      'Yes, the longer one must come first to be kept',
      'Yes, the shorter one must come first to be kept',
    ],
    correct: 0,
    explanation:
      'Both contain the time just before the shared end, so they overlap. If the first is kept, the second is removed. If the first starts too early and is removed, the second still gets its chance. In both orders, the count and the last end are the same.',
    solution: 'Greedy by end',
  },
  {
    question: 'Follow-up: each interval has a value. You want to keep the largest total value. Which approach fits?',
    difficulty: 'Hard',
    answers: [
      'A DP, since greedy by end can drop a valuable interval',
      'A DP, since the intervals can no longer be sorted',
      'Greedy by end, since it still leaves the most room',
      'Greedy by value, since the largest value must be kept',
    ],
    correct: 0,
    explanation:
      'Take `[1, 3]` with value 1 and `[2, 4]` with value 100. Greedy by end keeps the first and loses the 100. Greedy by value can also fail: one long interval worth 5 can block three short ones worth 4 each. A DP compares both choices for each interval.',
  },
];
