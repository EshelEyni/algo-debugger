import type { QuizQuestion } from '../types/quiz';

export const houseRobberIi: QuizQuestion[] = [
  {
    question: 'Why can one run of the normal House Robber fail here?',
    difficulty: 'Easy',
    answers: [
      'It may rob both the first and the last house',
      'It always skips the last house in the list',
      'It cannot start from the second house',
      'It may rob the same house twice in a circle',
    ],
    correct: 0,
    explanation:
      'In a circle, the first and last houses are neighbors. For `[3, 4, 3]`, the normal version robs both 3s and returns 6. That is not allowed, and the right answer is 4.',
  },
  {
    question: 'The code does two runs. Why is the time still O(n)?',
    difficulty: 'Easy',
    answers: [
      'The two runs stop as soon as they find the answer',
      'The second run reuses the results of the first',
      'Each run covers only half of the houses',
      'Two passes over n houses are still linear',
    ],
    correct: 3,
    explanation: 'Each run covers n - 1 houses, so the total is about 2n steps. A constant factor like 2 does not change the O() class.',
  },
  {
    question: 'Why do the two runs together cover every legal plan?',
    difficulty: 'Medium',
    answers: [
      'A legal plan always skips every second house',
      'A legal plan skips the first house, the last house, or both',
      'A legal plan always robs either the first or the last house',
      'A legal plan never robs more than half of the houses',
    ],
    correct: 1,
    explanation:
      'The first and last houses cannot both be robbed. So each plan fits in the range without the last house or in the range without the first. Inside each range, the houses form a normal row.',
  },
  {
    question: 'Why does each run create an array of size `hi - lo + 2`?',
    difficulty: 'Medium',
    answers: [
      'The two skipped houses also need an entry in the array',
      'The range wraps around, so its first two houses appear twice',
      'The range has `hi - lo + 1` houses, plus one entry for no houses',
      'The range has `hi - lo` houses, plus one entry for each end',
    ],
    correct: 2,
    explanation:
      'A range that includes both ends has `hi - lo + 1` items. `dp[0]` stands for "no houses yet", so there is one more entry. The last entry is then the answer for the whole range.',
    solution: 'DP array',
  },
  {
    question: 'You remove the check for a single house. What does the two variables solution return for `[5]`?',
    difficulty: 'Medium',
    answers: [
      '5, because one of the runs still sees it',
      '10, because both runs count the house',
      '-5, because the range has a negative length',
      '0, because both ranges are empty',
    ],
    correct: 3,
    explanation:
      'With n = 1, the ranges are 0 to -1 and 1 to 0. Neither contains a house, so `best` stays 0 in both runs. The right answer is 5, so this case needs its own check.',
    solution: 'Two variables',
  },
  {
    question: 'The best plan leaves out both the first and the last house. Which run finds it?',
    difficulty: 'Hard',
    answers: [
      'Only the run that skips the last house',
      'Both runs find it',
      'Neither, so a third run is needed',
      'Only the run that skips the first house',
    ],
    correct: 1,
    explanation:
      'Both ranges contain all the middle houses, and a run does not have to rob the end of its range. For `[1, 9, 1]`, both runs return 9. So a third run over the middle only would add nothing.',
  },
  {
    question: 'Idea: run House Robber once on the full row. If it robs both ends, subtract the smaller end. What does this give for `[3, 4, 3]`?',
    difficulty: 'Hard',
    answers: [
      '3, but the right answer is 4',
      '4, which is the right answer',
      '3, which is the right answer',
      '6, but the right answer is 4',
    ],
    correct: 0,
    explanation:
      'The full run picks 3 + 3 = 6, and subtracting one end leaves 3. But robbing only the middle house gives 4. When the ends cannot both be used, the best choice in the middle can change too. So you must solve the row again.',
  },
];
