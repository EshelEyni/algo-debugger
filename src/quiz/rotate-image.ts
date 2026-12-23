import type { QuizQuestion } from '../types/quiz';

export const rotateImage: QuizQuestion[] = [
  {
    question: 'In a 3 × 3 matrix, where does the value at row 0, column 1 end up?',
    difficulty: 'Easy',
    answers: ['Row 1, column 0', 'Row 2, column 1', 'Row 1, column 2', 'Row 0, column 2'],
    correct: 2,
    explanation:
      'Cell `(r, c)` goes to `(c, n - 1 - r)`. With `n = 3`, `(0, 1)` goes to `(1, 2)`. The top row becomes the right column, so the middle of the top becomes the middle of the right side.',
    solution: 'Copy',
  },
  {
    question: 'Why does the code write into `out`, and not straight into `matrix`?',
    difficulty: 'Easy',
    answers: [
      'It would overwrite values that it has not moved yet',
      'It would have to visit each cell of the matrix twice',
      'It would turn the matrix in the opposite direction',
      'It would write some values outside of the matrix',
    ],
    correct: 0,
    explanation:
      'The first step moves the value at `(0, 0)` to the top right corner. If this went straight into `matrix`, the old corner value would be lost before we move it. With `out`, the old values stay until the end.',
    solution: 'Copy',
  },
  {
    question: 'You replace the last two loops with `matrix = out`. The function still returns `matrix`. What goes wrong?',
    difficulty: 'Medium',
    answers: [
      'The returned matrix is not rotated',
      'The returned matrix holds only zeros',
      "The caller's own matrix is not changed",
      "The caller's own matrix becomes empty",
    ],
    correct: 2,
    explanation:
      'The assignment only makes the local name point to the new matrix. The caller still holds the old one. The returned value looks right, but the problem asks to change the given matrix. So the code must copy the cells back.',
    solution: 'Copy',
  },
  {
    question: 'You let `c` start at 0, and not at `r + 1`. What does the function do now?',
    difficulty: 'Medium',
    answers: [
      'It only transposes the matrix',
      'It rotates the matrix by 180 degrees',
      'It still rotates the matrix as before',
      'It only reverses each row',
    ],
    correct: 3,
    explanation:
      'Now each pair is swapped twice: once from `(r, c)` and once from `(c, r)`. The second swap undoes the first, so the transpose has no effect. Only the reverse is left, and it gives a mirror image.',
    solution: 'Transpose and reverse',
  },
  {
    question: 'Which steps rotate the matrix 90 degrees counterclockwise?',
    difficulty: 'Medium',
    answers: [
      'Transpose, then reverse the items in each row',
      'Transpose, then reverse the order of the rows',
      'Reverse the order of the rows, then transpose',
      'Reverse each row, then reverse the order of the rows',
    ],
    correct: 1,
    explanation:
      'For `[[1, 2], [3, 4]]`, the transpose is `[[1, 3], [2, 4]]`. With the rows in reverse order, it is `[[2, 4], [1, 3]]`, a turn to the left. Reversing the order of the rows first and then transposing turns the matrix to the right.',
    solution: 'Transpose and reverse',
  },
  {
    question: 'Follow-up: the matrix has 2 rows and 3 columns. Why can this code not rotate it in place?',
    difficulty: 'Hard',
    answers: [
      'The result has 3 rows and 2 columns, so the shape changes',
      'The rows have an odd length, so they cannot be reversed',
      'The matrix has 6 cells, so they cannot be split into pairs',
      'The two steps must then run in the opposite order',
    ],
    correct: 0,
    explanation:
      'A turn swaps the number of rows and columns. The swap of `(r, c)` with `(c, r)` needs both cells to exist, and `(0, 2)` has no partner `(2, 0)` here. So we build a new 3 × 2 matrix. Rows of odd length reverse without any problem.',
    solution: 'Transpose and reverse',
  },
  {
    question: 'Another in-place method moves the values around in cycles, one value to the next place. How many cells are in each cycle, not counting a center cell?',
    difficulty: 'Hard',
    answers: ['4', '2', '`n`', '`4 · (n - 1)`'],
    correct: 0,
    explanation:
      'Four turns of 90 degrees bring a cell back to its start. So each cell shares a cycle with three others, one on each side of the matrix. The whole outer ring has `4 · (n - 1)` cells, but it is made of `n - 1` separate cycles.',
  },
];
