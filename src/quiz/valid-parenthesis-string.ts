import type { QuizQuestion } from '../types/quiz';

export const validParenthesisString: QuizQuestion[] = [
  {
    question: 'What does the set `opens` hold after some letters?',
    difficulty: 'Easy',
    answers: [
      'Each index of an open `(` that is not closed yet',
      'Each number of open `(` that is possible at this point',
      'Each number of stars that can still act as `)`',
      'Each way to replace the stars used up to now',
    ],
    correct: 1,
    explanation:
      'A star has three meanings, so there can be several counts. After `"(*"`, the count can be 0, 1 or 2. Many choices of stars lead to the same count, and the set keeps it only once.',
    solution: 'Set of open counts',
  },
  {
    question: 'For `)`, why does the code go on only with counts `k > 0`?',
    difficulty: 'Easy',
    answers: [
      'A `)` can be ignored when nothing is open',
      'A count of 0 means the string is complete',
      'A count of 0 is already in the new set',
      'A `)` needs an open `(` before it to close',
    ],
    correct: 3,
    explanation:
      'With 0 open, there is nothing to close, so this choice of stars fails. The code drops it. If all counts are dropped, the set stays empty and the result is `false`.',
    solution: 'Set of open counts',
  },
  {
    question: 'Why can this solution take O(n²) time?',
    difficulty: 'Medium',
    answers: [
      'Each star makes the number of counts three times larger',
      'Each letter is compared with all the letters before it',
      'Up to about `n` counts are updated for each letter',
      'The set must be sorted again after each new letter',
    ],
    correct: 2,
    explanation:
      'After `i` letters, the count is between 0 and `i`. So the set has at most `i + 1` numbers, and the code visits each one for each letter. The counts do not multiply, because the set removes repeats.',
    solution: 'Set of open counts',
  },
  {
    question: 'What are `lo` and `hi` after the code reads `"(*)("`?',
    difficulty: 'Medium',
    answers: ['`lo = 0`, `hi = 2`', '`lo = 1`, `hi = 2`', '`lo = 1`, `hi = 3`', '`lo = 0`, `hi = 1`'],
    correct: 1,
    explanation:
      '`(` gives 1 and 1. `*` gives 0 and 2. `)` gives -1 and 1, and `lo` is set back to 0. The last `(` gives 1 and 2. Without the reset, `lo` would be 0.',
    solution: 'Greedy range',
  },
  {
    question: 'Why can the code return `false` as soon as `hi` is below 0?',
    difficulty: 'Medium',
    answers: [
      'Even with each star as `(`, there are too many `)`',
      'Even with each star as `)`, there are too many `(`',
      'The string has more stars than brackets so far',
      'The string has an odd number of letters so far',
    ],
    correct: 0,
    explanation:
      '`hi` is the count when each star acts as `(`. If even this count is below 0, some `)` has no partner. Later letters cannot help, because a `(` must come before its `)`.',
    solution: 'Greedy range',
  },
  {
    question: 'You remove the lines that set `lo` back to 0. Which string now gives a wrong result?',
    difficulty: 'Hard',
    answers: ['`"()"`', '`"(*"`', '`"*("`', '`"(()"`'],
    correct: 2,
    explanation:
      'For `"*("`, `lo` goes to -1 and then to 0, so the code returns `true`. But nothing closes the last `(`, so the answer is `false`. In the other three strings, `lo` never drops below 0, so the lines change nothing.',
    solution: 'Greedy range',
  },
  {
    question: 'Follow-up: the string can also contain `[` and `]`. Could you keep one `lo` and one `hi` for each type?',
    difficulty: 'Hard',
    answers: [
      'No, one star can never fit two types of brackets',
      'Yes, if each star changes the counts of both types',
      'Yes, if you check both types at the end of the string',
      'No, counts do not show which bracket was opened last',
    ],
    correct: 3,
    explanation:
      'In `"([)]"`, both types have equal counts at the end, and no count drops below 0. But the brackets cross, so the string is not valid. We need the order of the open brackets, for example with a stack or a DP over ranges.',
    solution: 'Greedy range',
  },
];
