import type { QuizQuestion } from '../types/quiz';

export const setMatrixZeroes: QuizQuestion[] = [
  {
    question: 'Why not set the row and column to 0 as soon as you find a 0 in the first pass?',
    difficulty: 'Easy',
    answers: [
      'The matrix can only be changed once',
      'It would need more memory than the flags',
      'New zeros would look like original zeros',
      'The loop would skip the next row',
    ],
    correct: 2,
    explanation:
      'Suppose we zero a row at once. The loop then meets those new zeros and zeroes their columns too. The zeros spread too far. So the first pass only collects flags.',
    solution: 'Row and column flags',
  },
  {
    question: 'What does the second solution improve over "Row and column flags"?',
    difficulty: 'Easy',
    answers: [
      'Time: O(m + n), not O(m · n)',
      'Extra space: O(1), not O(m + n)',
      'Extra space: O(1), not O(m · n)',
      'Time: O(m · n), not O(m² · n²)',
    ],
    correct: 1,
    explanation:
      'The first solution uses two arrays, with m and n flags. The second keeps the flags inside the matrix. Both still visit every cell, so the time stays O(m · n).',
  },
  {
    question: 'A 0 at `(r, c)` overwrites `matrix[r][0]` and `matrix[0][c]`. Why is no needed value lost?',
    difficulty: 'Medium',
    answers: [
      'Both cells are saved in `firstRowZero` first',
      'Both cells were already 0 before the pass',
      'Both cells get their old value back at the end',
      'Both cells must become 0 in the end anyway',
    ],
    correct: 3,
    explanation:
      '`matrix[r][0]` is in the same row as the 0, and `matrix[0][c]` is in the same column. The rules turn both into 0. We only write those zeros early.',
    solution: 'First row and column as flags',
  },
  {
    question: 'The matrix is `[[1, 2, 3], [4, 0, 5], [6, 7, 8]]`. What does it look like just after the flags are set, before any cells are filled?',
    difficulty: 'Medium',
    answers: [
      '`[[1, 0, 3], [0, 0, 0], [6, 0, 8]]`',
      '`[[0, 0, 3], [0, 0, 5], [6, 7, 8]]`',
      '`[[1, 0, 3], [0, 0, 5], [6, 7, 8]]`',
      '`[[1, 2, 3], [0, 0, 0], [6, 7, 8]]`',
    ],
    correct: 2,
    explanation:
      'The 0 is at row 1, column 1. It sets `matrix[1][0]` and `matrix[0][1]` to 0. The cells with 5 and 7 change later, when the code reads the flags.',
    solution: 'First row and column as flags',
  },
  {
    question: 'Why is a separate `firstRowZero` variable needed?',
    difficulty: 'Medium',
    answers: [
      'Row 0 and column 0 would share one flag cell',
      'Row 0 can be longer than column 0',
      'The matrix may have no zeros at all',
      'The first row is never checked for zeros',
    ],
    correct: 0,
    explanation:
      'The flag of row 0 would be `matrix[0][0]`, and so would the flag of column 0. One cell cannot say which of the two has a zero. So `matrix[0][0]` serves column 0, and the variable serves row 0.',
    solution: 'First row and column as flags',
  },
  {
    question: 'You move the final step, which zeroes row 0 if `firstRowZero` is true, to before the inner cells are filled. What happens when row 0 has a 0?',
    difficulty: 'Hard',
    answers: ['Only row 0 becomes 0', 'Row 0 keeps its old values', 'The whole matrix becomes 0', 'The result is still correct'],
    correct: 2,
    explanation:
      'Row 0 holds the column flags. If it is filled with zeros too early, every column looks flagged. `matrix[0][0]` is 0 as well, so column 0 is also zeroed. That is why row 0 must come last.',
    solution: 'First row and column as flags',
  },
  {
    question: 'The loop that fills the inner cells starts at `c = 1`. What could go wrong if it started at `c = 0`?',
    difficulty: 'Hard',
    answers: [
      'A 0 in `matrix[0][0]` would flag every row',
      'A 0 in `matrix[r][0]` would turn back into 1',
      'The flags in row 0 would be overwritten',
      'The original zeros would not be found',
    ],
    correct: 0,
    explanation:
      'At `c = 0`, the test also reads `matrix[0][0]`, the flag of column 0. If it is 0, the code sets `matrix[r][0]` to 0. But that cell is the flag of row `r`, so the rest of the row would be zeroed by mistake.',
    solution: 'First row and column as flags',
  },
];
