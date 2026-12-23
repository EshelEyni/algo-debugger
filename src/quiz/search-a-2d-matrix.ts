import type { QuizQuestion } from '../types/quiz';

export const searchA2dMatrix: QuizQuestion[] = [
  {
    question: 'What is special about the top-right corner?',
    difficulty: 'Easy',
    answers: [
      'Numbers to the left are bigger, and numbers below are smaller',
      'It is the biggest number in the whole matrix',
      'No number to the left is bigger, and all numbers below are bigger',
      'It is the middle number of the whole matrix',
    ],
    correct: 2,
    explanation:
      'From this corner, the two directions do opposite things. So each comparison tells the code exactly where to go: left for a smaller number, down for a bigger one.',
    solution: 'Staircase',
  },
  {
    question: 'The matrix has 4 columns. Which cell has the flat index 6? Rows and columns start at 0.',
    difficulty: 'Easy',
    answers: ['Row 1, column 2', 'Row 2, column 2', 'Row 1, column 1', 'Row 2, column 1'],
    correct: 0,
    explanation: 'The row is ⌊6 / 4⌋ = 1, and the column is 6 % 4 = 2. Flat indexes 0 to 3 fill row 0, and 4 to 7 fill row 1.',
    solution: 'One binary search',
  },
  {
    question: 'Each row is sorted. Which other rule makes the whole flat list sorted?',
    difficulty: 'Medium',
    answers: [
      'Each column is sorted from top to bottom',
      'Each number appears only once in the matrix',
      'Each row starts above the last number of the row before',
      'Each row has the same number of columns',
    ],
    correct: 2,
    explanation:
      'The rule makes the step from one row to the next go up as well. Sorted columns are not enough: `[[1, 5], [2, 6]]` has sorted rows and columns, but its flat list is 1, 5, 2, 6.',
    solution: 'One binary search',
  },
  {
    question: 'The matrix has 3 rows and 4 columns. How many cells does the staircase check at most?',
    difficulty: 'Medium',
    answers: ['7', '12', '4', '6'],
    correct: 3,
    explanation:
      'Each step without a match drops one row or one column. The longest path drops 2 rows and 3 columns and then checks one last cell: 2 + 3 + 1 = 6. In general it is m + n - 1, so the time is O(m + n).',
    solution: 'Staircase',
  },
  {
    question: 'Why can the staircase not start at the top-left corner?',
    difficulty: 'Medium',
    answers: [
      'The top-left number may already be bigger than the target',
      'Both moves lead to bigger numbers, so neither is clearly right',
      'The path from there would have to check every cell',
      'Both moves lead to smaller numbers, so the target is never found',
    ],
    correct: 1,
    explanation:
      'If the top-left number is too small, the target could be to the right or below. The code could not drop a row or a column safely. If it is bigger than the target, that is easy: the answer is `false`.',
    solution: 'Staircase',
  },
  {
    question: 'You write `m / rows` in place of `m / cols` to find the row. What can go wrong with 3 rows and 4 columns?',
    difficulty: 'Hard',
    answers: [
      'The code can ask for a row that does not exist',
      'The code still works, because rows · cols stays the same',
      'The code still works, but it reads column by column',
      'The code can loop forever on the same middle',
    ],
    correct: 0,
    explanation:
      'Flat indexes go up to 11. For `m = 10`, ⌊10 / 3⌋ is 3, but the last row is 2, so the code fails. Each row holds `cols` numbers, so you must divide by `cols`.',
    solution: 'One binary search',
  },
  {
    question: 'Follow-up: rows and columns are sorted, but a row may start with a smaller number than the last one of the row before. Which solution still works?',
    difficulty: 'Hard',
    answers: ['Both solutions', 'Only the staircase', 'Only the one binary search', 'Neither solution'],
    correct: 1,
    explanation:
      'The staircase needs only sorted rows and sorted columns. The flat list is no longer sorted, so the single binary search can drop the half that holds the target.',
  },
];
