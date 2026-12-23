import type { QuizQuestion } from '../types/quiz';

export const validSudoku: QuizQuestion[] = [
  {
    question: 'What does `rows[r]` hold in the hash set solution?',
    difficulty: 'Easy',
    answers: [
      'The columns that are filled in row r',
      'The digits that row r still needs',
      'All the cells of row r, with the dots',
      'The digits seen so far in row r',
    ],
    correct: 3,
    explanation:
      'When the code meets a digit, it asks if `rows[r]` already has it. If it does, the row has a duplicate. If not, the code adds the digit.',
    solution: 'Hash sets',
  },
  {
    question: 'What happens if the hash set solution does not skip the empty cells?',
    difficulty: 'Easy',
    answers: [
      'Two dots in one row count as a duplicate',
      'The code reads past the end of the board',
      'The dots replace digits in the sets',
      'The result stays the same, only slower',
    ],
    correct: 0,
    explanation:
      'The code would treat `"."` like a digit. The second dot in a row is already in the set, so the function returns `false`. Almost every board that is not full would fail.',
    solution: 'Hash sets',
  },
  {
    question: 'Which box index does the code give to the cell in row 4, column 7?',
    difficulty: 'Medium',
    answers: ['4', '5', '7', '8'],
    correct: 1,
    explanation:
      '⌊4 / 3⌋ is 1 and ⌊7 / 3⌋ is 2. So the box is 1 · 3 + 2 = 5. Rows and boxes count from 0. Box 5 is the right box in the middle band.',
  },
  {
    question: 'Row 0 has the digits 1, 3 and 4 so far. What number is in `rows[0]`?',
    difficulty: 'Medium',
    answers: ['26', '8', '13', '134'],
    correct: 2,
    explanation: 'Digit d sets bit d - 1. So 1, 3 and 4 give 1 + 4 + 8 = 13. You would get 26 with `1 << d`, without the `- 1`.',
    solution: 'Bitmask',
  },
  {
    question: 'For an n × n board, the bitmask solution uses O(n) space and the sets use O(n²). Why?',
    difficulty: 'Medium',
    answers: [
      'The bitmask solution stores only the duplicates',
      'The bitmask solution visits only n of the cells',
      'Each bitmask covers a row, a column and a box',
      'Each row, column and box is one number, not a set',
    ],
    correct: 3,
    explanation:
      'The bitmask solution keeps 3 · n numbers. Each number holds up to n digits as bits. A set stores each digit as its own item, so 3 · n sets can hold up to 3 · n² items.',
  },
  {
    question: 'In the bitmask solution, you replace `rows[r] |= bit` with `rows[r] += bit`. What changes?',
    difficulty: 'Hard',
    answers: [
      'A repeated digit is no longer detected',
      'The digit 9 spills over into the next row',
      'Nothing: that bit is always 0 at this point',
      'The digits must now come in sorted order',
    ],
    correct: 2,
    explanation:
      'The `if` above has already returned if the bit was set. So the bit is 0 here, and adding it gives the same result as `|=`. Still, `|=` is the safer habit: with `+=`, adding a bit twice would damage other bits.',
    solution: 'Bitmask',
  },
  {
    question: 'Follow-up: the board is 16 × 16 with 4 × 4 boxes. Which formula gives the box index?',
    difficulty: 'Hard',
    answers: ['`⌊r / 4⌋ * 3 + ⌊c / 4⌋`', '`⌊r / 4⌋ * 4 + ⌊c / 4⌋`', '`⌊r / 4⌋ + ⌊c / 4⌋`', '`⌊r / 3⌋ * 4 + ⌊c / 3⌋`'],
    correct: 1,
    explanation:
      'Each box is 4 cells wide and high, so you divide by 4. Each band of rows holds 4 boxes, so you multiply by 4. With `* 3`, box 3 of the first band and box 0 of the second band would both get index 3.',
  },
];
