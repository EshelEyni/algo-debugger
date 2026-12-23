import type { QuizQuestion } from '../types/quiz';

export const evaluateReversePolishNotation: QuizQuestion[] = [
  {
    question: 'What does the stack hold while the code reads the tokens?',
    difficulty: 'Easy',
    answers: [
      'All the tokens read so far, in order',
      'Operators that wait for their numbers',
      'Numbers that wait for an operator',
      'Only the result of the last operator',
    ],
    correct: 2,
    explanation:
      'The code pushes each number and each result. An operator never goes on the stack: it uses two numbers at once and pushes the answer.',
    solution: 'Stack',
  },
  {
    question: 'What are the time and space of the stack solution?',
    difficulty: 'Easy',
    answers: ['O(n) time, O(n) space', 'O(n²) time, O(n) space', 'O(n log n) time, O(n) space', 'O(n) time, O(1) space'],
    correct: 0,
    explanation:
      'The code reads each token once, and each push or pop costs O(1). The stack can hold about half of the tokens, as in `1 2 3 4 + + +`, so the space is O(n).',
    solution: 'Stack',
  },
  {
    question: 'The first pop gives `b`, and the second pop gives `a`. For which operators does this order matter?',
    difficulty: 'Medium',
    answers: ['All four operators', 'Only `-` and `/`', 'Only `+` and `*`', 'Only `/`'],
    correct: 1,
    explanation:
      'The right-hand number was pushed last, so it comes off first. For `5 3 -` the code must compute 5 - 3, not 3 - 5. For `+` and `*`, both orders give the same result.',
    solution: 'Stack',
  },
  {
    question: 'Why are the two tokens before the first operator always numbers?',
    difficulty: 'Medium',
    answers: [
      'Numbers and operators take turns in a valid expression',
      'Every operator comes right after exactly two numbers',
      'The code moves two numbers there before each pass',
      'No operator comes earlier, so only numbers can be there',
    ],
    correct: 3,
    explanation:
      'The scan stops at the first operator from the left, so everything before it is a number. A valid expression gives it at least two. Later operators can follow another operator, as in `1 2 3 + +`.',
    solution: 'Reduce in place',
  },
  {
    question: 'What makes the in-place solution O(n²)?',
    difficulty: 'Medium',
    answers: [
      'After each operator, it scans again from the left',
      'It sorts the tokens by operator before it starts',
      'It compares each operator with all the others',
      'It copies the whole array before each pass',
    ],
    correct: 0,
    explanation:
      'Each pass computes only one operator, and one pass can cost O(n). For `1 2 3 4 + + +`, every pass walks over the numbers again. Removing tokens from the array also costs up to O(n).',
    solution: 'Reduce in place',
  },
  {
    question: 'How many numbers are on the stack at most for `1 2 3 4 + + +`, and how many for `1 2 + 3 + 4 +`?',
    difficulty: 'Hard',
    answers: ['4 and 3', '7 and 7', '4 and 4', '4 and 2'],
    correct: 3,
    explanation:
      'The first expression pushes all four numbers before any operator. The second one adds as soon as it has two numbers, so the stack never grows past 2. Both give 10, but they need different amounts of memory.',
    solution: 'Stack',
  },
  {
    question: 'What changes if the division rounds down (`Math.floor` in JavaScript, `//` in Python)?',
    difficulty: 'Hard',
    answers: [
      'Every negative result is 1 too low',
      'A negative result with a remainder is 1 too low',
      'Every result with a remainder is 1 too low',
      'Nothing changes, because both ways drop the remainder',
    ],
    correct: 1,
    explanation:
      '-7 / 2 is -3.5. The problem wants -3, but rounding down gives -4. For 7 / 2 both ways give 3, and for -6 / 2 both give -3. So only negative results with a remainder change.',
  },
];
