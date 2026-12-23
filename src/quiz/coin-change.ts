import type { QuizQuestion } from '../types/quiz';

export const coinChange: QuizQuestion[] = [
  {
    question: 'Why does `dp` start with infinity in every entry except `dp[0]`?',
    difficulty: 'Easy',
    answers: [
      'It means that no way to make the amount is known yet',
      'It means that the amount can never be made',
      'It means that the amount needs every coin',
      'It means that the amount is larger than every coin',
    ],
    correct: 0,
    explanation:
      'Any real number of coins is smaller than infinity, so the first way found replaces it. If `dp[amount]` is still infinity at the end, no combination works, and the code returns -1.',
    solution: 'DP array',
  },
  {
    question: 'What are the time and space of the DP array solution?',
    difficulty: 'Easy',
    answers: [
      'O(amount + coins) time, O(amount) space',
      'O(coins²) time, O(amount) space',
      'O(amount · coins) time, O(amount) space',
      'O(amount · coins) time, O(coins) space',
    ],
    correct: 2,
    explanation: 'For each amount from 1 to `amount`, the code tries each coin once. It stores one number per amount.',
    solution: 'DP array',
  },
  {
    question: 'A greedy plan always takes the largest coin that fits. For which input is it wrong?',
    difficulty: 'Medium',
    answers: [
      '`coins = [1, 5, 10]`, `amount = 18`',
      '`coins = [1, 3, 4]`, `amount = 6`',
      '`coins = [1, 2, 5]`, `amount = 11`',
      '`coins = [1, 5, 10, 25]`, `amount = 30`',
    ],
    correct: 1,
    explanation:
      'For 6, the greedy plan takes 4 + 1 + 1, which is 3 coins. But 3 + 3 uses only 2. Greedy works for some coin sets, but not for all of them.',
  },
  {
    question: 'In the BFS, why is `count` the smallest number of coins when `amount` first appears in the queue?',
    difficulty: 'Medium',
    answers: [
      'Each round adds exactly one coin to every total',
      'The queue is sorted by the size of the totals',
      'The queue holds all the combinations that reach `amount`',
      'Each round adds the largest coin that still fits',
    ],
    correct: 0,
    explanation:
      'Round 1 holds all totals made with one coin, round 2 with two coins, and so on. If `amount` could be made with fewer coins, it would have appeared in an earlier round.',
    solution: 'BFS by count',
  },
  {
    question: 'You remove the `seen` set from the BFS. What happens?',
    difficulty: 'Medium',
    answers: [
      'The answer stays right, and the code gets faster',
      'The answer can be too large, but the time stays the same',
      'The loop never ends, even when `amount` can be made',
      'The answer stays right, but the queue can grow very fast',
    ],
    correct: 3,
    explanation:
      'The same total can be reached in many ways, like 1 + 5 and 5 + 1. Without `seen`, each copy is expanded again, so the queue can grow exponentially. The rounds still go by number of coins, so the first hit is still the best.',
    solution: 'BFS by count',
  },
  {
    question: 'You put the loop over the coins outside, and loop `a` upward from `coin` inside. What does the DP return?',
    difficulty: 'Hard',
    answers: [
      'A larger answer, because each coin is used at most once',
      'The same answer, because each minimum still sees every coin',
      '-1 more often, because later coins cannot use earlier ones',
      'The number of combinations instead of the fewest coins',
    ],
    correct: 1,
    explanation:
      'The minimum does not depend on the order of the coins. The coins can always be placed in the same order as the outer loop. Going upward lets one coin be used many times. The order does matter when you count ways, as in Coin Change II.',
    solution: 'DP array',
  },
  {
    question: 'Your language has no infinity. Is it safe to fill `dp` with `amount + 1` instead?',
    difficulty: 'Hard',
    answers: [
      'Yes, because every amount needs more than `amount` coins',
      'No, because adding 1 to it always overflows an integer',
      'Yes, because no answer can need more than `amount` coins',
      'No, because a real answer can also be `amount + 1`',
    ],
    correct: 2,
    explanation:
      'Each coin is worth at least 1, so `amount` can never need more than `amount` coins. The value `amount + 1` is therefore larger than every real answer. The final check must then compare with `amount + 1`. The largest integer is a risky choice, because adding 1 to it can overflow.',
    solution: 'DP array',
  },
];
