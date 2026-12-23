import type { QuizQuestion } from '../types/quiz';

export const decodeWays: QuizQuestion[] = [
  {
    question: 'What does `dp[i]` hold?',
    difficulty: 'Easy',
    answers: [
      'The number of ways to decode the first `i` digits',
      'The number of ways to decode the digits after index `i`',
      'The number of letters in the first `i` digits',
      'The letter that ends at digit `i`',
    ],
    correct: 0,
    explanation: 'The answer for the whole string is then `dp[n]`. Each new entry looks at the last code, which has one digit or two.',
    solution: 'DP array',
  },
  {
    question: 'Why does the code add `dp[i - 1]` only when `s[i - 1]` is not `"0"`?',
    difficulty: 'Easy',
    answers: [
      'A zero counts as the letter A',
      'A zero always ends the string',
      'No letter has the code 0',
      'A zero can only be the first digit',
    ],
    correct: 2,
    explanation: 'The codes go from 1 to 26. So `"0"` cannot be a code on its own. It is valid only as the second digit of 10 or 20.',
    solution: 'DP array',
  },
  {
    question: 'Why must `dp[0]` be 1 and not 0?',
    difficulty: 'Medium',
    answers: [
      'A string of digits always has at least one decoding',
      'The loop would read past the start of the array otherwise',
      'A code that starts the string needs one way to build on',
      'The first digit is always a valid code of its own',
    ],
    correct: 2,
    explanation:
      'Take `"12"`. The code 12 uses both digits, so it adds `dp[0]`. With `dp[0] = 1` this counts as one way. With 0, every entry would stay 0.',
    solution: 'DP array',
  },
  {
    question: 'How many ways are there to decode `"2101"`?',
    difficulty: 'Medium',
    answers: ['2', '1', '3', '0'],
    correct: 1,
    explanation:
      'The 0 must join the 1 before it, because `"01"` is not a code. That leaves only 2, 10, 1. The split 21, 01 is not valid, because a code cannot start with 0.',
  },
  {
    question: '`before` starts at 0, but `dp[0]` is 1. Why does this not cause a wrong answer?',
    difficulty: 'Medium',
    answers: [
      'The first pass never reads `before`',
      '`before` holds the same value as `cur`',
      'Each pass sets `before` back to 0',
      'The first digit is never `"0"`',
    ],
    correct: 0,
    explanation:
      'The two-digit rule runs only when `i >= 2`. The first pass uses just `cur`, which starts at 1 and plays the part of `dp[0]`. After that pass, `before` becomes 1.',
    solution: 'Two variables',
  },
  {
    question: 'While filling `dp`, you see two entries in a row that are 0. What do you know about the final answer?',
    difficulty: 'Hard',
    answers: [
      'It is the last entry that was not 0',
      'It is 0 only if the next digit is also 0',
      'It can recover if a 1 or a 2 follows',
      'It is 0, whatever digits follow',
    ],
    correct: 3,
    explanation:
      'Each entry reads only the two entries before it. If both are 0, the next one is 0, and so are all the rest. For `"301"`, `dp` is `[1, 1, 0, 0]`. So the code could stop early here.',
  },
  {
    question: 'Someone turns the two digits into a number and checks only that it is at most 26. Which input gives a wrong result?',
    difficulty: 'Hard',
    answers: ['`"27"`', '`"30"`', '`"10"`', '`"06"`'],
    correct: 3,
    explanation:
      '`"06"` becomes the number 6, which passes the check. The code then returns 1, but the answer is 0. The number must be at least 10 too. The other three inputs still give the right result.',
  },
];
