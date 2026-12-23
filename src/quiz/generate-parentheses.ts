import type { QuizQuestion } from '../types/quiz';

export const generateParentheses: QuizQuestion[] = [
  {
    question: 'The code adds `)` only if `close < open`. What does this rule prevent?',
    difficulty: 'Easy',
    answers: [
      'A string with more than 2n characters',
      'The same string in the answer twice',
      'A `)` that has no `(` to match',
      'More than `n` brackets of type `(`',
    ],
    correct: 2,
    explanation:
      'If `close` equals `open`, every `(` already has its partner. One more `)` would give something like `())`, and no later bracket can fix that.',
  },
  {
    question: 'What does each item on the stack hold?',
    difficulty: 'Easy',
    answers: [
      'A finished string and the number of its pairs',
      'A partial string and its counts of `(` and `)`',
      'One bracket and its position in the string',
      'A partial string and the index of its last `(`',
    ],
    correct: 1,
    explanation:
      'The counts tell the code which bracket may come next. Without them, it would have to count the brackets of the string again at each step.',
    solution: 'Stack (depth first)',
  },
  {
    question: 'For `n = 2`, the code pops the partial string `((`. What does it push?',
    difficulty: 'Medium',
    answers: ['Both `(()` and `(((`', 'Nothing', 'Only `(()`', 'Only `(((`'],
    correct: 2,
    explanation:
      'Here `open` is 2 and `close` is 0. `close < open` is true, so `(()` is pushed. `open < n` is false, so no third `(` is added.',
    solution: 'Stack (depth first)',
  },
  {
    question: 'What happens if the code pushes the `(` step before the `)` step?',
    difficulty: 'Medium',
    answers: [
      'The same strings come out in another order',
      'Some strings in the answer are not valid',
      'Some strings appear in the answer twice',
      'Some of the valid strings are missing',
    ],
    correct: 0,
    explanation:
      'The two rules stay the same, so the code finds the same strings. The last push is popped first, so now the `)` step is tried first. For `n = 2`, `()()` comes before `(())`.',
    solution: 'Stack (depth first)',
  },
  {
    question: 'Why does the level by level solution need more memory than the stack solution?',
    difficulty: 'Medium',
    answers: [
      'It keeps every level until the function returns',
      'It stores the bracket counts, and the stack does not',
      'It also builds invalid strings and removes them later',
      'It holds all partial strings of one length at once',
    ],
    correct: 3,
    explanation:
      'The widest level holds about as many strings as the answer itself. The stack solution finishes one string before it starts the next, so only a few strings wait on the stack. The old level is not kept: the new one replaces it.',
  },
  {
    question: 'Why does neither solution check that a finished string is valid?',
    difficulty: 'Hard',
    answers: [
      'Any string with 2n brackets is valid',
      'The two rules allow no invalid string to be built',
      'Invalid strings are popped before they are finished',
      'Each string is compared with the earlier ones',
    ],
    correct: 1,
    explanation:
      '`close` never passes `open`, and `open` never passes `n`. So at 2n characters, both counts must be `n`, and every `)` has a partner. Length alone proves nothing: `))((` also has 4 characters.',
  },
  {
    question: 'Another idea: build every string of 2n brackets and keep the valid ones. For `n = 3`, how many are built, and how many are kept?',
    difficulty: 'Hard',
    answers: ['36 built, 5 kept', '64 built, 20 kept', '64 built, 5 kept', '12 built, 5 kept'],
    correct: 2,
    explanation:
      'Each of the 6 places has 2 choices, so there are 2⁶ = 64 strings. Only 5 are valid. 20 strings have three of each bracket, but most of them close too early. The two rules avoid all this wasted work.',
  },
];
