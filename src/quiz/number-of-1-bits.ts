import type { QuizQuestion } from '../types/quiz';

export const numberOf1Bits: QuizQuestion[] = [
  {
    question: 'What is the job of `& 1` after the shift?',
    difficulty: 'Easy',
    answers: ['It clears the lowest 1 bit', 'It keeps only the lowest bit', 'It moves to the next bit', 'It adds 1 to the count'],
    correct: 1,
    explanation:
      'The shift brings bit i to position 0. The number 1 has a single 1 bit, at position 0. So `& 1` drops all the other bits and leaves 0 or 1.',
    solution: 'Check every bit',
  },
  {
    question: 'n is 23, which is 10111 in binary. How many loop rounds does each solution need?',
    difficulty: 'Easy',
    answers: ['5 and 4', '32 and 5', '23 and 4', '32 and 4'],
    correct: 3,
    explanation: '"Check every bit" always tests all 32 positions. "Drop the lowest 1" does one round per 1 bit, and 23 has four of them.',
  },
  {
    question: 'Why does `n & (n - 1)` clear exactly the lowest 1 bit?',
    difficulty: 'Medium',
    answers: [
      '`n - 1` has the same bits as n, moved one to the right',
      '`n - 1` is always even, so its last bit is 0',
      '`n - 1` changes only that bit and the zeros below it',
      '`n - 1` flips every bit of n, so nothing matches',
    ],
    correct: 2,
    explanation:
      'Take 12 = 1100. 12 - 1 = 11 = 1011. The lowest 1 became 0, and the zeros below it became 1. The higher bits are the same. So 1100 & 1011 = 1000, and only the lowest 1 is gone.',
    solution: 'Drop the lowest 1',
  },
  {
    question: 'A third version adds `n & 1` to the count and shifts n right by one, until n is 0. How many rounds does it need for n = 128?',
    difficulty: 'Medium',
    answers: ['8', '1', '7', '32'],
    correct: 0,
    explanation:
      '128 is 10000000 in binary, which has 8 bits. This version stops after the highest 1 bit, so it needs 8 rounds. "Drop the lowest 1" needs only one round, because there is only one 1 bit.',
  },
  {
    question: 'How can you use the trick `n & (n - 1)` to test if a positive n is a power of two?',
    difficulty: 'Medium',
    answers: ['The result must be 1', 'The result must be `n - 1`', 'The result must be 0', 'The result must be n'],
    correct: 2,
    explanation:
      'A power of two has exactly one 1 bit. Clearing it leaves 0. For example, 8 & 7 = 0, but 6 & 5 = 4. We need n to be positive, because 0 would also pass.',
  },
  {
    question: 'In JavaScript, why is the loop condition `n !== 0` and not `n > 0`?',
    difficulty: 'Hard',
    answers: [
      '`&` can give a negative number',
      '`n - 1` can be larger than n',
      'n can be a fraction after `&`',
      '`n > 0` would add one extra round',
    ],
    correct: 0,
    explanation:
      'Bit operations in JavaScript return signed 32-bit numbers. For n = 4294967295, the first `&` gives -2. With `n > 0` the loop would stop there and return 1, not 32.',
    solution: 'Drop the lowest 1',
  },
  {
    question: 'Follow-up: the function is called billions of times. How can you trade a little memory for speed?',
    difficulty: 'Hard',
    answers: [
      'Store the counts for all 32-bit numbers',
      'Store all 32 bits of n in an array',
      'Sort the inputs so that small ones come first',
      'Store the counts for all 256 byte values',
    ],
    correct: 3,
    explanation:
      'Split n into four bytes, look up each byte in the table, and add the four counts. The table has only 256 entries. A table for all 32-bit numbers would need more than 4 billion entries.',
  },
];
