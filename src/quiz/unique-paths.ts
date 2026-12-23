import type { QuizQuestion } from '../types/quiz';

export const uniquePaths: QuizQuestion[] = [
  {
    question: 'Why do all the cells in the top row and left column hold 1?',
    difficulty: 'Easy',
    answers: [
      'They are the only cells with two ways in',
      'They are all one move away from the start',
      'The robot can reach them only by going straight',
      'They hold a placeholder that is replaced later',
    ],
    correct: 2,
    explanation:
      'The robot can only move right or down. To stay in the top row, it must always go right. So there is just one path to each of those cells, and the same holds for the left column.',
    solution: 'DP table',
  },
  {
    question: 'Why is `dp[r][c]` the sum of the cell above and the cell to the left?',
    difficulty: 'Easy',
    answers: [
      'The next move out of the cell goes to one of those two',
      'The last move into the cell comes from one of those two',
      'The robot must pass through both cells on each path',
      'The two cells always hold the same number of paths',
    ],
    correct: 1,
    explanation:
      'Every path enters the cell by moving down or by moving right. A path cannot do both as its last move. So we add the two counts.',
    solution: 'DP table',
  },
  {
    question: 'What are the time and space of the one row solution?',
    difficulty: 'Easy',
    answers: ['O(m · n) time, O(n) space', 'O(n) time, O(n) space', 'O(m + n) time, O(n) space', 'O(m · n) time, O(m · n) space'],
    correct: 0,
    explanation: 'It still computes every cell of the grid, so the time does not change. It keeps only one row with n numbers.',
    solution: 'One row',
  },
  {
    question: 'Just before `row[c] += row[c - 1]` runs, what does `row[c]` hold?',
    difficulty: 'Medium',
    answers: [
      'The number of moves made in this row',
      'The number of paths to the cell on the left',
      'The number of paths to the current cell',
      'The number of paths to the cell above',
    ],
    correct: 3,
    explanation:
      '`row[c]` was last changed in the previous row, so it belongs to the cell above. `row[c - 1]` was just changed, so it belongs to the cell on the left. The sum is the value for the current cell.',
    solution: 'One row',
  },
  {
    question: 'The grid has 5 rows and 1,000,000 columns. How can the one row solution use much less memory?',
    difficulty: 'Medium',
    answers: [
      'Skip the first row, because it holds only 1s',
      'Go through each row from right to left instead',
      'Keep only every second value of the row',
      'Swap `m` and `n`, because the answer stays the same',
    ],
    correct: 3,
    explanation:
      'If you mirror the grid along its diagonal, right moves become down moves. The number of paths does not change. After the swap, the row has only 5 entries. So the space can be O(min(m, n)).',
    solution: 'One row',
  },
  {
    question: 'Follow-up: some cells are blocked. How does the DP table change?',
    difficulty: 'Hard',
    answers: [
      'Blocked cells get 0, and so do edge cells behind a block',
      'Blocked cells get 1, and they are left out of the sums',
      'Blocked cells copy the value of the cell above them',
      'Blocked cells get 0, and all the edge cells stay 1',
    ],
    correct: 0,
    explanation:
      'No path can go through a blocked cell, so its count is 0. In the top row, the robot cannot go around a block, so all the cells after it are 0 too. The same is true in the left column. Filling the edges with 1s is no longer right.',
    solution: 'DP table',
  },
  {
    question: 'Which formula gives the answer without any table?',
    difficulty: 'Hard',
    answers: [
      'Choose `m` moves out of `m + n`',
      'Choose `m - 1` moves out of `m · n`',
      'Choose `m - 1` moves out of `m + n - 2`',
      'Multiply `m - 1` by `n - 1`, then add 1',
    ],
    correct: 2,
    explanation:
      'Every path has `m - 1` down moves and `n - 1` right moves, so `m + n - 2` moves in total. A path is fixed once you choose which of them go down. For a 3 × 3 grid, you choose 2 out of 4, which is 6.',
  },
];
