import type { QuizQuestion } from '../types/quiz';

export const sumOfTwoIntegers: QuizQuestion[] = [
  {
    question: 'What does `a ^ b` give?',
    difficulty: 'Easy',
    answers: ['The places where a carry starts', 'The full sum of a and b', 'The bits that a and b share', 'The sum without the carries'],
    correct: 3,
    explanation:
      'In one binary place, 0 + 1 = 1 and 1 + 1 = 0 with a carry. XOR gives exactly these bits and ignores the carry. `a & b` finds the places where a carry starts.',
    solution: 'XOR and carry',
  },
  {
    question: 'Why is `a & b` shifted left by one?',
    difficulty: 'Easy',
    answers: [
      'The lowest bit of a sum is always 0',
      'A carry belongs to the next higher place',
      'The shift removes carries already used',
      'The shift doubles the answer at the end',
    ],
    correct: 1,
    explanation:
      'When both bits are 1, the place overflows, and the extra 1 goes one place to the left. It works like the carry in decimal addition: 5 + 5 puts a 1 in the tens place.',
    solution: 'XOR and carry',
  },
  {
    question: 'In one round, `x`, `y` and `carry` are all 1. What are `bit` and the new `carry`?',
    difficulty: 'Medium',
    answers: ['`bit` is 1 and `carry` is 1', '`bit` is 0 and `carry` is 1', '`bit` is 1 and `carry` is 0', '`bit` is 0 and `carry` is 0'],
    correct: 0,
    explanation:
      '1 + 1 + 1 = 3, which is 11 in binary. So we write 1 and carry 1. XOR of three 1s is 1, and at least two of the three are 1, so there is a carry.',
    solution: 'Full adder per bit',
  },
  {
    question: 'The input is a = 4, b = 7. What are `a` and `b` after the first round?',
    difficulty: 'Medium',
    answers: ['a = 11, b = 0', 'a = 3, b = 4', 'a = 3, b = 8', 'a = 4, b = 8'],
    correct: 2,
    explanation:
      '4 is 100 and 7 is 111. The XOR is 011, which is 3. The AND is 100, and shifted left it is 1000, which is 8. The next round gives a = 11 and b = 0.',
    solution: 'XOR and carry',
  },
  {
    question: 'What happens if you update `a` before you compute `carry`?',
    difficulty: 'Medium',
    answers: [
      '`b` becomes 0 only after 32 rounds',
      '`carry` is computed from the wrong `a`',
      'The result is right, but it takes more rounds',
      'The result is right only when `b` is even',
    ],
    correct: 1,
    explanation:
      'The carry needs the old `a`. Take a = 1, b = 1. If `a` becomes 0 first, then `a & b` is 0 and the carry is lost. The function returns 0, not 2.',
    solution: 'XOR and carry',
  },
  {
    question: 'Why does the loop always end?',
    difficulty: 'Hard',
    answers: [
      '`a` gets smaller in each round until it is 0',
      '`b` is cut in half in each round until it is 0',
      'Each round clears exactly one bit of `a`',
      'The carry gains a zero on the right in each round',
    ],
    correct: 3,
    explanation:
      'The new `b` is shifted left by one. So after k rounds, its lowest k bits are 0. The numbers have 32 bits, so after at most 32 rounds `b` is 0. With small numbers it often ends much sooner.',
    solution: 'XOR and carry',
  },
  {
    question: 'In the Python code, what happens for a = -2, b = 3 if you remove both `& MASK`?',
    difficulty: 'Hard',
    answers: [
      'The loop ends, but the result is a large positive number',
      'The loop ends after 32 rounds and returns 0',
      'The carry moves left forever, and the loop never ends',
      'Python raises an error because the number overflows',
    ],
    correct: 2,
    explanation:
      'Python integers have no fixed size. A negative number acts as if it had endless 1s on the left. So the carry finds another 1 at each place and never falls off. The mask keeps 32 bits, and then the carry falls off the end.',
    solution: 'XOR and carry',
  },
];
