import type { QuizQuestion } from '../types/quiz';

export const partitionLabels: QuizQuestion[] = [
  {
    question: 'What does `last` store?',
    difficulty: 'Easy',
    answers: [
      'Each letter → the number of times it appears',
      'Each letter → the last piece that contains it',
      'Each letter → the last index where it appears',
      'Each index → the last letter seen before it',
    ],
    correct: 2,
    explanation:
      'The first loop writes the index of each letter. A later index replaces the earlier one, so the last one stays. For `"abca"`, `last` has `a → 3`.',
    solution: 'Last index map',
  },
  {
    question: 'Why does `end` move further when the code finds a new letter in the piece?',
    difficulty: 'Easy',
    answers: [
      'That letter may appear again later, and must stay in this piece',
      'That letter may appear earlier, in a piece that is already closed',
      'Each piece must have at least one letter that is not repeated',
      'Each piece must be longer than the piece that comes before it',
    ],
    correct: 0,
    explanation:
      'A letter may be in only one piece. So the piece must reach the last place of each letter in it. If the letter does not appear past `end`, then `end` stays the same.',
  },
  {
    question: 'What is the result for `s = "ababcdc"`?',
    difficulty: 'Medium',
    answers: ['`[7]`', '`[4, 1, 2]`', '`[4, 3]`', '`[3, 1, 3]`'],
    correct: 2,
    explanation:
      'The last `a` is at 2 and the last `b` is at 3, so the first piece is `"abab"`. The last `c` is at 6, so the second piece is `"cdc"`. The `d` lies between the two `c` letters, so it cannot stand alone.',
  },
  {
    question: 'Why does cutting at the first possible place give the most pieces?',
    difficulty: 'Medium',
    answers: [
      'An early cut makes all of the pieces the same length',
      'An early cut lowers the last index of the letters after it',
      'An early cut is the only one that keeps the pieces in order',
      'An early cut never blocks a cut that was possible later',
    ],
    correct: 3,
    explanation:
      'A place is a safe cut if no letter appears on both sides of it. This does not depend on the other cuts. So we can take each safe cut as soon as we see it, and we get all of them.',
    solution: 'Last index map',
  },
  {
    question: 'In the Python code, why is the inner loop a `while`, and not `for i in range(start, end + 1)`?',
    difficulty: 'Medium',
    answers: [
      '`range` would leave out the last index of the piece',
      '`range` would not see that `end` grows in the loop',
      '`range` would search the string again in each step',
      '`range` would start again at 0 for each new piece',
    ],
    correct: 1,
    explanation:
      'Python computes `range(start, end + 1)` once, before the first step. If `end` grows later, the loop still stops at the old end. For `"abacbc"`, the loop would stop at index 2. It would never read the `c` at index 3, so the first piece would have 5 letters, not 6. A `while` checks `i <= end` each time.',
    solution: 'Search each time',
  },
  {
    question: 'After a cut, the code changes `start` but does not reset `end`. Why is this safe?',
    difficulty: 'Hard',
    answers: [
      'The last index of the next letter is always past the old `end`',
      'The next letter always sets `end` back to 0',
      'The old `end` is always equal to the last index',
      'The old `end` is needed for the size of the next piece',
    ],
    correct: 0,
    explanation:
      'A cut happens at `i === end`. The next letter is at `i + 1`, so its last index is at least `i + 1`. This is larger than the old `end`, so the max replaces it at once.',
    solution: 'Last index map',
  },
  {
    question: 'Follow-up: the letters arrive one by one, and you cannot see what comes next. Can you still output each piece as soon as it ends?',
    difficulty: 'Hard',
    answers: [
      'No, a later letter could reopen a piece that looks closed',
      'No, the Map would have to store every index of each letter',
      'Yes, since each letter of `s` is read only once',
      'Yes, if the Map is updated when each letter arrives',
    ],
    correct: 0,
    explanation:
      'After `"ab"`, two pieces of size 1 look right. But if the next letter is `a`, all three letters must be in one piece. You need the last index of each letter, and you know it only after the whole string has arrived.',
    solution: 'Last index map',
  },
];
