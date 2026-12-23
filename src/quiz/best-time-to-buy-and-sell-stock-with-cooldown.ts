import type { QuizQuestion } from '../types/quiz';

export const bestTimeToBuyAndSellStockWithCooldown: QuizQuestion[] = [
  {
    question: 'At the end of a day you own no stock. What is the difference between `sold` and `rest`?',
    difficulty: 'Easy',
    answers: [
      '`sold` means that you made a profit, and `rest` that you did not',
      '`sold` means that you sold today, and `rest` that you did not',
      '`sold` means that you may buy tomorrow, and `rest` that you may not',
      '`sold` means that you will sell tomorrow, and `rest` that you will not',
    ],
    correct: 1,
    explanation:
      'In both states you own nothing. The difference decides what you may do tomorrow. After `sold` you must wait a day, but after `rest` you may buy.',
  },
  {
    question: 'Why does `hold` start at `-prices[0]`?',
    difficulty: 'Easy',
    answers: [
      'Buying on the first day costs that much',
      'The first price must be paid back at the end',
      'Holding on the first day is not allowed',
      'Selling on the first day would lose money',
    ],
    correct: 0,
    explanation:
      '`hold` is the best profit while you own a stock. On day 0 you can own one only if you bought it that day. So you have spent `prices[0]` and earned nothing yet.',
  },
  {
    question: 'Which part of the code makes sure that the cooldown is respected?',
    difficulty: 'Medium',
    answers: [
      'The answer is the larger of `sold` and `rest`',
      '`hold` can buy only from the `rest` of the day before',
      '`sold` can sell only from the `hold` of the day before',
      'The loop skips one day each time a stock is sold',
    ],
    correct: 1,
    explanation:
      'If you sold yesterday, you are in `sold`, not in `rest`. The buy rule does not read `sold`, so you cannot buy today. Tomorrow that profit will have moved to `rest`, and then you can buy.',
    solution: 'State table',
  },
  {
    question: 'Why does the final answer ignore `hold`?',
    difficulty: 'Medium',
    answers: [
      'You must sell on the last day by the rules',
      'The value of `hold` is always 0 on the last day',
      '`hold` was already added to `sold` and `rest`',
      'A stock that you never sell only costs money',
    ],
    correct: 3,
    explanation:
      'If you end with a stock, you paid for it and got nothing back. Not buying it would have been better, and `rest` covers that plan. You do not have to sell on the last day.',
  },
  {
    question: 'Why does the three variables solution save `prevSold` (`prev_sold` in Python)?',
    difficulty: 'Medium',
    answers: [
      "`rest` needs yesterday's `sold`, but `sold` changes first",
      "`rest` needs today's `sold`, but `sold` changes last",
      "`hold` needs yesterday's `sold`, but `sold` changes first",
      '`sold` needs its own old value to find the new one',
    ],
    correct: 0,
    explanation:
      'The line for `sold` runs first and overwrites the old value. `rest` must use the profit from a sale yesterday, not from a sale today. Without the saved value, the cooldown day would disappear.',
    solution: 'Three variables',
  },
  {
    question: 'The prices only fall: `[3, 2, 1]`. What are `sold` and `rest` after the last day?',
    difficulty: 'Hard',
    answers: [
      '`sold` is -2 and `rest` is 0',
      '`sold` is 0 and `rest` is 0',
      '`sold` is -1 and `rest` is 0',
      '`sold` is -1 and `rest` is -1',
    ],
    correct: 2,
    explanation:
      '`sold` must sell today, even at a loss. The best way is to buy at 2 and sell at 1, which gives -1. `rest` can stay out of the market, so it is 0. That is why the code returns the larger of the two.',
  },
  {
    question: 'Follow-up: there is no cooldown now, but each sale costs a fee. What changes?',
    difficulty: 'Hard',
    answers: [
      'Subtract the fee on every day that you hold, and allow buying at any time',
      'Subtract the fee when you sell, and allow buying right after a sale',
      'Subtract one fee from the final answer, and keep all the rules',
      'Subtract the fee when you sell, and keep the rule for buying',
    ],
    correct: 1,
    explanation:
      'The fee belongs to each sale, so `sold` becomes `hold + price - fee`. Without a cooldown, the profit from a sale can be used to buy again at once. So `sold` and `rest` can even become one state.',
  },
];
