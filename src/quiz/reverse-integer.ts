import type { QuizQuestion } from '../types/quiz';

export const reverseInteger: QuizQuestion[] = [
  {
    question: 'Why does the code set the sign aside first?',
    difficulty: 'Easy',
    answers: [
      'The reversed text would have the minus at the end',
      'A negative number has no digits to reverse',
      'The minus would count as one of the ten digits',
      'The range check works only on positive numbers',
    ],
    correct: 0,
    explanation:
      'The text of -1234 reversed is `"4321-"`, which is not a number. So the code reverses only the digits of 1234 and puts the sign back after that.',
    solution: 'String',
  },
  {
    question: 'What does the function return for x = 1200?',
    difficulty: 'Easy',
    answers: ['0021', '2100', '21', '12'],
    correct: 2,
    explanation:
      'The first two popped digits are 0, and `0 * 10 + 0` is still 0. Then come 2 and 1, so `res` becomes 21. A number has no leading zeros, so no extra code is needed.',
    solution: 'Pop and push',
  },
  {
    question: 'Why does the code check the range before `res * 10 + d` and not after it?',
    difficulty: 'Medium',
    answers: [
      'After it, `res` may already be outside the range',
      'After it, the last digit `d` is no longer known',
      'After it, x is always 0, so the loop has ended',
      'After it, `res` has lost the sign of x',
    ],
    correct: 0,
    explanation:
      'The problem says we cannot store numbers outside 32 bits. In many languages, the value would already have overflowed, so a later check would look at a wrong number. That is why the code compares `res` with `MAX / 10` first.',
    solution: 'Pop and push',
  },
  {
    question: 'Where does the 7 in `d > 7` come from?',
    difficulty: 'Medium',
    answers: [
      'It is the number of digits that are always safe',
      'It is the largest digit that x can end with',
      'It is the first digit that rounds up to 10',
      'It is the last digit of the largest 32-bit integer',
    ],
    correct: 3,
    explanation:
      'The largest value is 2147483647. If `res` is already 214748364, then `res * 10` is 2147483640. We can add at most 7. The smallest value ends in 8, so the other check uses -8.',
    solution: 'Pop and push',
  },
  {
    question: 'Why is the time O(digits), and how does this relate to the value of x?',
    difficulty: 'Medium',
    answers: [
      'It is O(|x|), because each step lowers x by one',
      'It is O(log |x|), because each digit means ten times more',
      'It is O(√|x|), because half of the digits are swapped',
      'It is O(|x| log |x|), because each digit is sorted',
    ],
    correct: 1,
    explanation:
      'Each round handles one digit. When x becomes ten times larger, the loop does only one more round. That is logarithmic growth. A 32-bit number has at most 10 digits.',
  },
  {
    question: 'With a valid 32-bit x, `d > 7` is never true when `res` is exactly 214748364. Why?',
    difficulty: 'Hard',
    answers: [
      '`d` is then the first digit of x, so it is at most 2',
      '`d` is then 0, because x has no digits left',
      '`res` skips that value, because it ends in 4',
      'The code returns 0 before `res` gets that large',
    ],
    correct: 0,
    explanation:
      '`res` has nine digits, so `d` is the tenth digit popped. That is the first digit of x. A 10-digit number in the 32-bit range starts with 1 or 2. The check is still useful, because it shows clearly that the push is safe.',
    solution: 'Pop and push',
  },
  {
    question: 'The code cuts `x / 10` toward zero. What would happen for x = -5 if it rounded down instead?',
    difficulty: 'Hard',
    answers: [
      'x would become 0, and the function would return -5',
      'x would become 1, and the function would return -51',
      'x would stay at -1, and the function would return 0',
      'x would stay at -5, and the loop would never end',
    ],
    correct: 2,
    explanation:
      '-0.5 rounded down is -1, and -0.1 rounded down is -1 again. So x never reaches 0. The code pushes -1 again and again: -5, -51, -511. Then the range check stops it and returns 0. Cut toward zero, -0.5 becomes 0, and the loop ends.',
    solution: 'Pop and push',
  },
];
