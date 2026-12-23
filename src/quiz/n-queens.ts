import type { QuizQuestion } from '../types/quiz';

export const nQueens: QuizQuestion[] = [
  {
    question: 'A placement is stored as `queens = [1, 3, 0, 2]`. What does the 3 mean?',
    difficulty: 'Easy',
    answers: [
      'The queen in row 3 is in column 1',
      'The queen in row 0 is in column 3',
      'The queen in row 1 is in column 3',
      'There are 3 queens on the board so far',
    ],
    correct: 2,
    explanation:
      'The index is the row and the value is the column. Index 1 holds 3. Each row has exactly one queen, so one number per row is enough, and two queens can never share a row.',
    solution: 'Check the board',
  },
  {
    question: 'Which square is on the same `row - col` diagonal as row 1, column 2?',
    difficulty: 'Easy',
    answers: ['Row 2, column 1', 'Row 1, column 3', 'Row 3, column 2', 'Row 3, column 4'],
    correct: 3,
    explanation:
      '1 - 2 is -1, and 3 - 4 is also -1. One step down and one step right changes both numbers by one, so the difference stays the same. Row 2, column 1 is on the other diagonal, where the sum is the same.',
    solution: 'Sets of attacks',
  },
  {
    question: '`n = 4`, and the first queen is in row 0, column 1. Which columns are safe in row 1?',
    difficulty: 'Medium',
    answers: ['Only 3', 'Only 0 and 2', 'Only 2 and 3', 'Only 0, 2 and 3'],
    correct: 0,
    explanation:
      'Column 1 is taken. Columns 0 and 2 are one column away and one row away, so they are on a diagonal. Column 3 is two columns away but only one row away, so it is safe.',
    solution: 'Check the board',
  },
  {
    question: 'What do the three sets improve compared with the `safe` function?',
    difficulty: 'Medium',
    answers: [
      'Fewer squares have to be checked in each row',
      'Fewer queens have to be placed before a solution',
      'Each square is checked in O(1), not in O(n)',
      'The solutions need less memory than before',
    ],
    correct: 2,
    explanation:
      '`safe` goes through all the queens above the square. The sets answer the same question with three lookups. Both versions try the same squares, and the sets take some extra memory.',
  },
  {
    question: 'A row has n squares, but the bound uses n! and not nⁿ. Why?',
    difficulty: 'Medium',
    answers: [
      'Each row has one square less than the row above',
      'Each solution is found again after a rotation',
      'Each queen removes n squares from its own row',
      'Each queen takes away a column for the rows below',
    ],
    correct: 3,
    explanation:
      'The first row has n free columns, the second at most n - 1, the third at most n - 2. Multiplied together, this gives n!. The diagonals remove even more squares.',
  },
  {
    question: 'You forget to remove the column from its set when a queen leaves the board. What is the result for `n = 4`?',
    difficulty: 'Hard',
    answers: ['An empty list', 'The same two solutions', 'Only the first solution', 'Boards with two queens in one column'],
    correct: 0,
    explanation:
      'Columns stay blocked after a failed try. The search starts in column 0, which has no solution. By the time it is done, all 4 columns are in the set. So every later queen is skipped, and nothing is recorded.',
    solution: 'Sets of attacks',
  },
  {
    question: 'Follow-up: you need only the number of solutions, and n is even. Which trick cuts the work in half?',
    difficulty: 'Hard',
    answers: [
      'Try only the even columns in each row, then double the count',
      'Try only the left half of row 0, then double the count',
      'Fill only the top half of the rows, then double the count',
      'Check only one of the two diagonals, then halve the count',
    ],
    correct: 1,
    explanation:
      'The mirror image of a solution is also a solution. The mirror moves the queen in row 0 from the left half to the right half. So both halves have the same number of solutions. For `n = 4`, each half has one.',
  },
];
