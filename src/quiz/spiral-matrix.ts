import type { QuizQuestion } from '../types/quiz';

export const spiralMatrix: QuizQuestion[] = [
  {
    question: 'What does the `seen` grid tell us?',
    difficulty: 'Easy',
    answers: [
      'Which cells are already in the result',
      'How many times we turned at each cell',
      'The order in which we read the cells',
      'Which direction we took from each cell',
    ],
    correct: 0,
    explanation:
      '`seen[r][c]` becomes `true` when we read the cell. The walk treats a seen cell like a wall, so it turns there and moves into the next inner ring.',
    solution: 'Walk and turn',
  },
  {
    question: 'What do `top`, `bottom`, `left` and `right` describe during the loop?',
    difficulty: 'Easy',
    answers: [
      'The part of the matrix that is already read',
      'The four corners of the whole matrix',
      'The part of the matrix that is still unread',
      'The row and column of the next cell to read',
    ],
    correct: 2,
    explanation:
      'The bounds start at the edges of the matrix. After a side is read, its bound moves inward. When the bounds cross, no unread cell is left.',
    solution: 'Shrink the bounds',
  },
  {
    question: 'Both solutions take O(m · n) time. What does "Shrink the bounds" do better?',
    difficulty: 'Medium',
    answers: [
      'It reads each cell fewer times',
      'It needs only O(1) extra space',
      'It also works when m and n differ',
      'It returns a shorter result',
    ],
    correct: 1,
    explanation:
      '"Walk and turn" keeps a `seen` grid as large as the matrix, so it uses O(m · n) extra space. "Shrink the bounds" keeps four numbers. Both read each cell once, and both work on any m × n matrix.',
  },
  {
    question: 'You delete the check `if (top <= bottom)` but keep the code inside it. What does `[[1, 2, 3]]` return?',
    difficulty: 'Medium',
    answers: ['`[1, 2, 3]`', '`[1, 2, 3, 3, 2, 1]`', '`[1, 2, 3, 2]`', '`[1, 2, 3, 2, 1]`'],
    correct: 3,
    explanation:
      'The first loop reads 1, 2, 3. Then `top` is 1 and `right` is 1, but `bottom` is still 0. Without the check, the code reads row 0 backward from column 1, so it adds 2 and 1 again.',
    solution: 'Shrink the bounds',
  },
  {
    question: 'Why does `top++` come before the loop that reads the right column?',
    difficulty: 'Medium',
    answers: [
      'So the loop skips the bottom-right corner',
      'So the next lap starts at the same row',
      'So the `while` loop can end after one lap',
      'So the top-right corner is not read twice',
    ],
    correct: 3,
    explanation:
      'The top row already includes its last cell, the top-right corner. The right column starts at `top`. If `top` had not moved yet, that corner would be added again.',
    solution: 'Shrink the bounds',
  },
  {
    question: 'After the last cell, the code still moves `r` and `c`, perhaps to a seen cell or outside the matrix. Why is this safe?',
    difficulty: 'Hard',
    answers: [
      'The `% 4` brings `r` and `c` back inside',
      'The loop ends before it reads the new position',
      'The turn always leads to a cell not seen yet',
      'The `if` stops the move at the last cell',
    ],
    correct: 1,
    explanation:
      'The loop runs exactly rows · cols times, once per cell. After the last cell there is no next round, so nobody uses the new `r` and `c`. The `% 4` only wraps the direction `d`.',
    solution: 'Walk and turn',
  },
  {
    question: 'Follow-up: you must walk the spiral counterclockwise, starting down from the top-left corner. What is the smallest change?',
    difficulty: 'Hard',
    answers: [
      'Reorder `dirs` to down, right, up, left',
      'Reorder `dirs` to up, right, down, left',
      'Start with `d = 1` and change nothing else',
      'Start at the top-right corner of the matrix',
    ],
    correct: 0,
    explanation:
      'The rule stays the same: go straight until a wall or a seen cell, then take the next direction. Only the order of directions changes. With `d = 1` alone, the walk goes down and then left, straight out of the matrix.',
    solution: 'Walk and turn',
  },
];
