import type { QuizQuestion } from '../types/quiz';

export const burstBalloons: QuizQuestion[] = [
  {
    question: 'What does each item on the stack hold?',
    difficulty: 'Easy',
    answers: [
      'The balloons already burst, and the coins still to earn',
      'The index of the next balloon, and the coins it will pay',
      'The balloons that are left, and the coins earned so far',
      'The two ends of a range, and the best total inside it',
    ],
    correct: 2,
    explanation:
      'Each item is one state of the game. We need the balloons that are left to find the next neighbors. We need the coins so far to know the total when no balloons are left.',
    solution: 'Brute force (every order)',
  },
  {
    question: 'Why does the code put a 1 at each end of the array?',
    difficulty: 'Easy',
    answers: [
      'A balloon at the edge then has a real neighbor worth 1',
      'The two extra balloons can be burst for more coins',
      'The number of balloons must be even for the split',
      'The table needs a value of 1 in its base cells',
    ],
    correct: 0,
    explanation:
      'The rules say that past either end there is a balloon with 1. With the two 1s in the array, the formula `a[l] · a[k] · a[r]` works at the edges too. The added 1s are never burst.',
    solution: 'Interval DP',
  },
  {
    question: 'Why does the gap between `l` and `r` start at 2, and not at 1?',
    difficulty: 'Easy',
    answers: [
      'With a gap of 1, there is only one balloon to burst',
      'With a gap of 1, `r` goes past the end of the array',
      'With a gap of 1, no balloon lies between `l` and `r`',
      'With a gap of 1, `l` and `r` are the same balloon',
    ],
    correct: 2,
    explanation:
      '`dp[l][r]` covers only the balloons strictly between `l` and `r`. If `r = l + 1`, there are none, so the value stays 0. The table already starts with 0. A gap of 2 holds exactly one balloon.',
    solution: 'Interval DP',
  },
  {
    question: 'Why does `k` stand for the balloon that bursts last in the range, and not first?',
    difficulty: 'Medium',
    answers: [
      'The last balloon always pays the most coins',
      'The first balloon must be next to `l` or `r`',
      'There are fewer choices for the last balloon',
      'The two sides then do not affect each other',
    ],
    correct: 3,
    explanation:
      'While `k` stands, it separates the left side from the right side. So each side is its own smaller problem. If `k` burst first, its two neighbors would become neighbors of each other, and the sides would mix.',
    solution: 'Interval DP',
  },
  {
    question: 'What could go wrong if the outer loop went over the long gaps first?',
    difficulty: 'Medium',
    answers: [
      'The code would count the coins of some balloons twice',
      'The code would read inner ranges that are not filled yet',
      'The code would burst the two added 1s before the others',
      'The code would need a third index to describe each range',
    ],
    correct: 1,
    explanation:
      '`dp[l][r]` uses `dp[l][k]` and `dp[k][r]`. Both cover a shorter gap. If the long gap comes first, these cells are still 0, so the total is too small.',
    solution: 'Interval DP',
  },
  {
    question: 'You change the coins for `k` to `a[k - 1] · a[k] · a[k + 1]`. Why is this wrong?',
    difficulty: 'Hard',
    answers: [
      'Balloons `k - 1` and `k + 1` may have burst before `k`',
      '`k - 1` or `k + 1` may be outside of the array `a`',
      'It counts the coins of `k - 1` and `k + 1` two times',
      'It is right only when all of the numbers are different',
    ],
    correct: 0,
    explanation:
      '`k` is the last one to burst between `l` and `r`. By then, every other balloon in the range is gone. So its neighbors are `l` and `r`. `k - 1` and `k + 1` are always inside the array, because `l < k < r`.',
    solution: 'Interval DP',
  },
  {
    question: 'You add memoization to the brute force: you save the best result for each set of balloons that are left. How many sets of balloons are possible for `n` balloons?',
    difficulty: 'Hard',
    answers: ['2ⁿ', 'n²', 'n³', 'n!'],
    correct: 0,
    explanation:
      'Each balloon is either burst or still there, so there are 2ⁿ sets. This is far fewer than the n! orders, but still too many. The interval DP needs only O(n²) states, because it describes a range by its two ends.',
    solution: 'Brute force (every order)',
  },
];
