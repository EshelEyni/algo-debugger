import type { QuizQuestion } from '../types/quiz';

export const bestTimeToBuyAndSellStock: QuizQuestion[] = [
  {
    question: 'In the brute force solution, why does `j` start at `i + 1`?',
    difficulty: 'Easy',
    answers: [
      'The first day is never a good day to buy',
      'The price on the next day is always higher',
      'It lowers the time complexity to O(n)',
      'You must sell on a later day than you buy',
    ],
    correct: 3,
    explanation:
      'Day i is the buy day and day j is the sell day. The sale must come later, so j is larger than i. The two loops are still O(n²).',
    solution: 'Brute force',
  },
  {
    question: 'What does `l` point to in the sliding window solution?',
    difficulty: 'Easy',
    answers: [
      'The cheapest day seen so far',
      'The day before the sell day',
      'The best sell day seen so far',
      'The first day with a profit',
    ],
    correct: 0,
    explanation:
      'When a lower price appears, `l` jumps to it. So `prices[l]` is the best buy price for any later sell day. The code compares it with the price on day `r`.',
    solution: 'Sliding window',
  },
  {
    question: 'Why can you not just return the highest price minus the lowest price?',
    difficulty: 'Medium',
    answers: [
      'The highest price may appear more than once',
      'The difference may be a negative number',
      'The highest price may come before the lowest',
      'Finding both prices takes O(n log n) time',
    ],
    correct: 2,
    explanation:
      'In `[10, 1, 5, 6, 7, 1]` the highest price is 10, on the first day. You cannot buy at 1 and then sell on an earlier day. The right answer is 7 - 1 = 6, not 9.',
  },
  {
    question: '`prices[r]` is lower than `prices[l]`, so `l` jumps to `r`. Why is it safe to forget the old buy day?',
    difficulty: 'Medium',
    answers: [
      'The old day has already been part of the best trade',
      'The new day gives more profit on every later sale',
      'The old day could only have been sold at a loss',
      'The new day is followed by at least one higher price',
    ],
    correct: 1,
    explanation:
      'Every later sell day can also use the new day, and the new day is cheaper. So the old day can never win again. Its best profit so far is already saved in `best`.',
    solution: 'Sliding window',
  },
  {
    question: 'What does the sliding window solution return for `[7, 2, 9, 1, 5]`?',
    difficulty: 'Medium',
    answers: ['4', '8', '5', '7'],
    correct: 3,
    explanation:
      'Buying at 2 and selling at 9 gives 7. Then `l` jumps to the price 1, and selling at 5 gives only 4. `best` keeps the 7. A profit of 8 is not possible, because 9 comes before 1.',
    solution: 'Sliding window',
  },
  {
    question: 'You replace `l = r` with a step of one: `l` goes up by 1. What does the function return for `[3, 5, 1, 6]`?',
    difficulty: 'Hard',
    answers: ['5', '3', '2', '1'],
    correct: 2,
    explanation:
      'On day 1 the profit is 5 - 3 = 2. At price 1, `l` moves only to the price 5, not to the 1. Then 6 - 5 = 1. So the result is 2. The right answer is 6 - 1 = 5. `l` must jump all the way to the new lowest price.',
    solution: 'Sliding window',
  },
  {
    question: 'Follow-up: you may now trade as often as you like, but hold only one coin at a time. How do you get the maximum profit?',
    difficulty: 'Hard',
    answers: [
      'Add up every rise from one day to the next',
      'Take the best single trade and double it',
      'Add up the profit of every pair of days',
      'Take the highest price minus the lowest',
    ],
    correct: 0,
    explanation:
      'A long rise equals the sum of its daily rises. So you can take every rise and skip every fall. For `[1, 5, 3, 6]` that is 4 + 3 = 7, better than the best single trade of 5. This is O(n) time and O(1) space.',
  },
];
