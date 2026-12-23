import type { QuizQuestion } from '../types/quiz';

export const reverseBits: QuizQuestion[] = [
  {
    question: 'Why must the binary text be padded to 32 digits before it is reversed?',
    difficulty: 'Easy',
    answers: [
      'The leading zeros become the last bits',
      'The conversion back needs an even length',
      'The text would be read as a decimal number',
      'The result would turn negative',
    ],
    correct: 0,
    explanation:
      'For n = 1, the text without padding is `"1"`, and its reverse is also 1. With 32 digits, the 1 moves to the front and the result is 2^31. The zeros hold the right places.',
    solution: 'String',
  },
  {
    question: 'The first round reads the lowest bit of n. Where is this bit in the final result?',
    difficulty: 'Easy',
    answers: [
      'At the lowest position, bit 0',
      'At position 16, in the middle',
      'At the highest position, bit 31',
      'At the position of the highest 1 of n',
    ],
    correct: 2,
    explanation:
      'Each later round moves `res` one place to the left. The first bit is moved 31 times, so it ends at position 31. This is exactly the reverse of position 0.',
    solution: 'Bit by bit',
  },
  {
    question: 'n is 13, which is 1101 in binary. What is `res` after three rounds?',
    difficulty: 'Medium',
    answers: ['3', '5', '6', '11'],
    correct: 1,
    explanation:
      'The rounds read the bits from the right: 1, 0, 1. So `res` goes 1, 2, 5, which is 101 in binary. After a fourth round it would be 11.',
    solution: 'Bit by bit',
  },
  {
    question: 'You change the order: first add the bit to `res`, then double it. What does the function return?',
    difficulty: 'Medium',
    answers: ['Half of the right answer', 'The same answer as before', 'The original number n', 'Twice the right answer'],
    correct: 3,
    explanation:
      'Now `res` is doubled after the last bit too. That is one shift too many. In the right order, the last bit read stays at position 0.',
    solution: 'Bit by bit',
  },
  {
    question: 'In JavaScript, why does the code use `res * 2` and not `res << 1`?',
    difficulty: 'Medium',
    answers: [
      '`<<` works only on even numbers',
      '`<<` drops the lowest bit of `res`',
      '`<<` could make the result negative',
      '`<<` is slower than a multiplication',
    ],
    correct: 2,
    explanation:
      '`<<` returns a signed 32-bit number. When a 1 reaches bit 31, the result is read as negative. The problem asks for an unsigned number, and `* 2` keeps it positive.',
    solution: 'Bit by bit',
  },
  {
    question: 'In JavaScript, you replace `n >>> 1` with `n >> 1`. What happens to the result?',
    difficulty: 'Hard',
    answers: [
      'It stays correct for every n',
      'It is wrong when the highest bit of n is 1',
      'It is wrong when n is odd',
      'It is wrong for every n except 0',
    ],
    correct: 0,
    explanation:
      '`>>` fills the left side with copies of the sign bit, not with zeros. But the loop runs only 32 rounds, so it reads just the 32 original bits. The filled bits are never read. In a loop that runs until n is 0, `>>` could go on forever.',
    solution: 'Bit by bit',
  },
  {
    question: 'Follow-up: the function is called many times. You keep a table with the reverse of each byte. How do you build the result from the four bytes of n?',
    difficulty: 'Hard',
    answers: [
      'Reverse each byte and keep the byte order',
      'Keep each byte as it is and reverse the byte order',
      'Reverse each byte and also reverse the byte order',
      'Reverse only the first and the last byte',
    ],
    correct: 2,
    explanation:
      'The lowest byte must end up as the highest byte, and its bits must be reversed too. The table has only 256 entries, and each call needs four lookups.',
  },
];
