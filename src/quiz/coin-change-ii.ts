import type { QuizQuestion } from '../types/quiz';

export const coinChangeIi: QuizQuestion[] = [
  {
    question: 'Why is there one way to make the amount 0?',
    difficulty: 'Easy',
    answers: ['You take no coins at all', 'You take the smallest coin', 'You take a coin with the value 0', 'You take each coin once'],
    correct: 0,
    explanation:
      'The empty combination adds up to 0. This 1 is the base for all the other counts. When a coin has exactly the value `a`, it adds the 1 for amount 0.',
  },
  {
    question: 'In the DP table, what does `dp[i - 1][a]` add to `dp[i][a]`?',
    difficulty: 'Easy',
    answers: [
      'The combinations that use every coin kind',
      'The combinations that use coin kind `i` exactly once',
      'The combinations for the amount `a - 1`',
      'The combinations that do not use coin kind `i`',
    ],
    correct: 3,
    explanation:
      'Each combination either uses coin kind `i` or does not. The row above counts the ones without it. The other term counts the ones that use it at least once.',
    solution: 'DP table',
  },
  {
    question: 'In the DP table, why does the second term read row `i` and not row `i - 1`?',
    difficulty: 'Medium',
    answers: [
      'The row above is already overwritten',
      'The amount `a` may be smaller than the coin',
      'The same coin kind may be used again',
      'The coins are sorted from small to large',
    ],
    correct: 2,
    explanation:
      'After you take one coin of kind `i`, you may take more of the same kind. Row `i` allows that. Row `i - 1` would allow each kind at most once.',
    solution: 'DP table',
  },
  {
    question: 'In the one row solution, `a` starts at `coin`. Why can it skip the smaller amounts?',
    difficulty: 'Medium',
    answers: [
      'Their counts were already doubled by the last coin',
      'The coin does not fit, so their counts become 0',
      'The coin does not fit, so their counts stay the same',
      'Their counts are computed later by a smaller coin',
    ],
    correct: 2,
    explanation:
      'A coin of 5 cannot be part of the amount 3. So the number of ways to make 3 does not change. In the full table, this is the case where the value is only copied from the row above.',
    solution: 'One row',
  },
  {
    question: 'In the one row solution, you change `a` to go from `amount` down to `coin`. What does the code count now?',
    difficulty: 'Medium',
    answers: [
      'The same combinations as before the change',
      'Combinations that use every coin at least once',
      'Combinations where the order also matters',
      'Combinations that use each coin at most once',
    ],
    correct: 3,
    explanation:
      'Going down, `dp[a - coin]` has not been changed by this coin yet. So the coin can be added only once. Going up, that entry may already include the coin, which is what this problem needs.',
    solution: 'One row',
  },
  {
    question: 'You swap the loops: amounts outside, coins inside. What is returned for `amount = 4`, `coins = [1, 2, 3]`?',
    difficulty: 'Hard',
    answers: [
      '4, because the order of the loops does not matter',
      '7, because each order is counted separately',
      '1, because only the last coin is counted',
      '3, because each coin is used at most once',
    ],
    correct: 1,
    explanation:
      'Now each amount tries every coin as the last one. So 1 + 3 and 3 + 1 count as two ways. The right answer is 4: 1+1+1+1, 1+1+2, 2+2 and 1+3. With the coins outside, each combination is built in only one order.',
    solution: 'One row',
  },
  {
    question: 'The problem promises distinct coin values. What would the code return for `amount = 2`, `coins = [2, 2]`?',
    difficulty: 'Hard',
    answers: [
      '2, because it treats the two coins as different kinds',
      '1, because equal combinations are counted only once',
      '3, because it also counts the pair of both coins',
      '0, because the two coins cancel each other out',
    ],
    correct: 0,
    explanation:
      'The first 2 gives one way to make 2. The second 2 adds another. The code never compares coin values, so it counts two ways. If duplicates were possible, you would remove them first.',
  },
];
