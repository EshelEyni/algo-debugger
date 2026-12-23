import type { QuizQuestion } from '../types/quiz';

export const validParentheses: QuizQuestion[] = [
  {
    question: 'Why does a stack fit this problem?',
    difficulty: 'Easy',
    answers: [
      'The first bracket opened must be the first one closed',
      'The last bracket opened must be the first one closed',
      'The brackets must be sorted by type before the check',
      'The string has to be read again from the right side',
    ],
    correct: 1,
    explanation:
      'In `([{}])` the `{` opens last and closes first. A stack gives back the last item first, so the top is always the bracket that must close next. A queue would give back the oldest bracket.',
    solution: 'Stack',
  },
  {
    question: 'Why does the stack solution not simply return `true` after the loop?',
    difficulty: 'Easy',
    answers: [
      'Some close brackets may still be on the stack',
      'The last bracket has not been checked yet',
      'Some open brackets may never have been closed',
      'The loop may have stopped at a wrong bracket',
    ],
    correct: 2,
    explanation:
      'For `"(("` the loop finds no error, but two brackets are still open. The stack is not empty, so the result is `false`. Close brackets are never pushed, and a wrong one returns `false` at once.',
    solution: 'Stack',
  },
  {
    question:
      'Idea: keep one counter for each bracket type. A counter must never go below 0 and must end at 0. Which string fools this check?',
    difficulty: 'Medium',
    answers: ['`"([)]"`', '`"())"`', '`"(["`', '`"]["`'],
    correct: 0,
    explanation:
      'In `"([)]"` each type opens once and then closes once, so both counters are fine. But the brackets cross, so the string is not valid. Counters do not remember the order between types. A stack does.',
  },
  {
    question: 'Why is the solution that removes pairs O(n²)?',
    difficulty: 'Medium',
    answers: [
      'There are n/2 pairs, and each is compared with every other',
      'Each round makes the string longer before it gets shorter',
      'Each round sorts the brackets that are left by their type',
      'There can be about n/2 rounds, and each reads the string',
    ],
    correct: 3,
    explanation:
      'In `((()))` only the inner pair is next to each other. Removing it frees the next one. So a deep string of length n needs n/2 rounds, and each round costs O(n).',
    solution: 'Remove pairs',
  },
  {
    question: 'In the Python code, you delete the `not stack` check. What happens for `s = ")"`?',
    difficulty: 'Medium',
    answers: [
      '`stack[-1]` is `None`, so it returns `False`',
      '`stack[-1]` raises an `IndexError`',
      '`pairs[c]` raises a `KeyError`',
      'The bracket is pushed, so it returns `False`',
    ],
    correct: 1,
    explanation:
      'No bracket was opened, so the stack is empty. In Python, reading the last item of an empty list raises an `IndexError`. The check runs first and returns `False` before that can happen.',
    solution: 'Stack',
  },
  {
    question: 'Follow-up: the string has only `(` and `)`. How can you use O(1) space?',
    difficulty: 'Hard',
    answers: [
      'Count both types, and compare the totals at the end',
      'Check that the first and last brackets match',
      'Count the open ones, fail below 0, and end at 0',
      'Check that the length of the string is even',
    ],
    correct: 2,
    explanation:
      'With one type, the stack holds only equal items, so its size is all you need. Going below 0 means that a bracket closes before it opens. Comparing only the totals would accept `")("`.',
  },
  {
    question: 'The input may now contain letters. What does the stack solution return for `"a(b)"`, with no changes?',
    difficulty: 'Hard',
    answers: [
      '`false`: it pushes the letters like open brackets',
      '`true`: it ignores everything except brackets',
      '`true`: each letter is popped by the next bracket',
      '`false`: it stops at the very first letter',
    ],
    correct: 0,
    explanation:
      'The `else` branch pushes everything that is not a close bracket. So the stack is `a`, `(`, `b` when the `)` comes. The top is `b`, not `(`, so the result is `false`. The fix is to push only open brackets and skip the rest.',
    solution: 'Stack',
  },
];
