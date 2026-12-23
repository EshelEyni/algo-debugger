import type { QuizQuestion } from '../types/quiz';

export const houseRobber: QuizQuestion[] = [
  {
    question: 'What does `dp[i]` mean in the DP array solution?',
    difficulty: 'Easy',
    answers: [
      'The most money from the first `i` houses',
      'The number of houses robbed so far',
      'The most money if house `i` is robbed',
      'The money in house `i`',
    ],
    correct: 0,
    explanation:
      '`dp[0]` is 0, because there are no houses yet. The value does not say whether the last house was robbed. It is just the best total for that part of the street.',
    solution: 'DP array',
  },
  {
    question: 'For each new house, the code takes the larger of two values. What are they?',
    difficulty: 'Easy',
    answers: [
      'The total of even houses, and the total of odd houses',
      'The best total to its left, and the best to its right',
      'The money in this house, and the money in the next one',
      'The best total if you skip it, and the best if you rob it',
    ],
    correct: 3,
    explanation:
      'If you skip the house, the best total stays the same. If you rob it, you add its money to the best total from before its neighbor. The larger one wins.',
  },
  {
    question: 'What does the two variables solution improve over the DP array?',
    difficulty: 'Easy',
    answers: [
      'The time, from O(n) to O(log n)',
      'The time, from O(n²) to O(n)',
      'The space, from O(n) to O(1)',
      'The space, from O(n²) to O(n)',
    ],
    correct: 2,
    explanation:
      'Each new value needs only the last two values, so the array is not needed. Both versions visit each house once, so the time is O(n) in both.',
  },
  {
    question: 'A candidate robs all the even indexes or all the odd indexes, whichever total is larger. Which input breaks this?',
    difficulty: 'Medium',
    answers: ['`[2, 9, 8, 3, 6]`', '`[1, 2, 3]`', '`[5, 1, 5, 1]`', '`[2, 1, 1, 2]`'],
    correct: 3,
    explanation:
      'In `[2, 1, 1, 2]`, both totals are 3. The best plan robs the first and last houses for 4. It skips two houses in a row, which the simple pattern never does.',
  },
  {
    question: 'In the loop, why is the money `nums[i - 1]` and not `nums[i]`?',
    difficulty: 'Medium',
    answers: [
      '`nums[i]` is a neighbor, so its money cannot be used',
      '`dp[i]` covers `i` houses, so the last one is at index `i - 1`',
      'The loop goes through the houses from right to left',
      'House `i - 1` was already robbed in the previous pass',
    ],
    correct: 1,
    explanation:
      '`dp` has one extra entry for "no houses". So its indexes are shifted by one from `nums`. For i = 2, the new house is the second one, `nums[1]`.',
    solution: 'DP array',
  },
  {
    question: 'Suppose the loop sets `best = next` first, and then `before = best`. What is returned for `[2, 9, 8, 3, 6]`?',
    difficulty: 'Hard',
    answers: [
      '28, because every house gets robbed',
      '6, because only the last house counts',
      '16, because the order does not matter',
      '9, because only the largest house counts',
    ],
    correct: 0,
    explanation:
      'Now `before` always equals `best`, so it includes the neighbor. Each pass becomes `best + x`, and the code adds up all the houses: 2 + 9 + 8 + 3 + 6 = 28. The correct answer is 16. (In Python, the new value is named `next_best`.)',
    solution: 'Two variables',
  },
  {
    question: 'Follow-up: there must now be at least two houses between any two robbed houses. What changes in the DP?',
    difficulty: 'Hard',
    answers: [
      'Robbing adds to both `dp[i - 2]` and `dp[i - 3]`',
      'Robbing adds to `dp[i - 1]` instead of `dp[i - 2]`',
      'Robbing adds to `dp[i - 3]` instead of `dp[i - 2]`',
      'Skipping keeps `dp[i - 2]` instead of `dp[i - 1]`',
    ],
    correct: 2,
    explanation:
      'If you rob the i-th house, the two houses before it must be skipped. So the best earlier total covers the first `i - 3` houses. Skipping still keeps `dp[i - 1]`. The first few houses also need care, because `i - 3` can be negative.',
  },
];
