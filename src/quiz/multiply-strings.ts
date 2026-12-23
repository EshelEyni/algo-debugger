import type { QuizQuestion } from '../types/quiz';

export const multiplyStrings: QuizQuestion[] = [
  {
    question: 'Why does the code return early when one input is `"0"`?',
    difficulty: 'Easy',
    answers: [
      'The result would be an empty string',
      'The carry could never go back to 0',
      'The loops would never end',
      'The result could have extra zeros, like `"000"`',
    ],
    correct: 3,
    explanation:
      'For `"123"` and `"0"`, the row would be `"000"`, and adding it to the total keeps all three zeros. The value is right, but the text should be just `"0"`.',
    solution: 'Partial products',
  },
  {
    question: 'Why does `res` have length m + n?',
    difficulty: 'Easy',
    answers: [
      'The product always has exactly that many digits',
      'There is one place for each pair of digits',
      'One half holds digits and the other holds carries',
      'The product never has more digits than that',
    ],
    correct: 3,
    explanation:
      '99 · 99 = 9801 has 2 + 2 digits. But 10 · 10 = 100 has only three, so the first place may stay 0. The number of digit pairs is m · n, not m + n.',
    solution: 'Position array',
  },
  {
    question: 'What does the line that adds zeros to the end of `row` do?',
    difficulty: 'Medium',
    answers: [
      'It makes all the rows equally long',
      'It gives the row the right place value',
      'It leaves room for the last carry',
      'It removes leading zeros from the row',
    ],
    correct: 1,
    explanation:
      'In 123 · 456, the 5 means 50. The code computes 123 · 5 = 615 and adds one zero to get 6150. On paper, we shift the row to the left instead.',
    solution: 'Partial products',
  },
  {
    question: '`num1` has 3 digits and `num2` has 2 digits. Where in `res` does the last digit of `num1[0] · num2[1]` go?',
    difficulty: 'Medium',
    answers: ['Index 2', 'Index 1', 'Index 3', 'Index 4'],
    correct: 0,
    explanation:
      'The code adds the product at `i + j + 1`, which is 0 + 1 + 1 = 2. The carry goes to index 1. Check it: `num1[0]` counts hundreds and `num2[1]` counts ones. Index 2 of 5 is the hundreds place.',
    solution: 'Position array',
  },
  {
    question: 'The loop that skips zeros stops at `res.length - 1` (`len(res) - 1` in Python). Why does it not go to the very end?',
    difficulty: 'Medium',
    answers: [
      'The last digit is never 0',
      'The last place holds only a carry',
      'A product of 0 must keep one zero',
      'The last digit was already checked',
    ],
    correct: 2,
    explanation:
      'If the product is 0, every place in `res` is 0. A loop to the very end would skip all of them and return an empty string. Stopping one place earlier leaves `"0"`.',
    solution: 'Position array',
  },
  {
    question: 'After the inner loop, the code puts `carry` in front of `row` as it is. Why is `carry` always a single digit?',
    difficulty: 'Hard',
    answers: [
      'The code takes `carry % 10` in each round',
      '9 · 9 plus a carry of 8 is only 89',
      'The carry goes back to 0 after each digit',
      'A row has at most as many digits as `num1`',
    ],
    correct: 1,
    explanation:
      'The largest digit product is 81, so the first carry is at most 8. After that, the largest value is 81 + 8 = 89, and its carry is 8 again. So the carry never passes 8.',
    solution: 'Partial products',
  },
  {
    question: 'You change the inner loop so that `j` goes from left to right. What goes wrong?',
    difficulty: 'Hard',
    answers: [
      'The digits of the product come out reversed',
      'The code writes outside the bounds of `res`',
      'Each product is added at the wrong place value',
      'A carry can reach a place that was already finished',
    ],
    correct: 3,
    explanation:
      'The carry goes one place to the left. From right to left, the next step reads that place and reduces it to one digit. From left to right, that place is already done. For 99 · 99, `res` ends as `[8, 18, 0, 1]`, not `[9, 8, 0, 1]`.',
    solution: 'Position array',
  },
];
