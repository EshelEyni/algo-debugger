import type { QuizQuestion } from '../types/quiz';

export const minStack: QuizQuestion[] = [
  {
    question: 'Which call is too slow in the solution that scans for the minimum?',
    difficulty: 'Easy',
    answers: [
      '`push`, because it compares with every value',
      '`getMin`, because it reads the whole stack',
      '`pop`, because it must find a new minimum',
      '`top`, because it walks to the end of the array',
    ],
    correct: 1,
    explanation:
      '`getMin` looks at every value, so it takes O(n). The problem asks for O(1). The other calls touch only the top of the stack, so they are O(1).',
    solution: 'Scan for min',
  },
  {
    question: 'What does `minStack[i]` hold in the two stacks solution?',
    difficulty: 'Easy',
    answers: [
      'The smallest value above index i',
      'The index of the smallest value',
      'The i-th smallest value in `stack`',
      'The smallest value in `stack[0..i]`',
    ],
    correct: 3,
    explanation:
      'Each entry is the minimum of the stack at that height. So the top of `minStack` is the minimum of the whole stack. `minStack` is not a sorted copy of the values.',
    solution: 'Two stacks',
  },
  {
    question: 'Why is it not enough to keep the minimum in a single variable?',
    difficulty: 'Medium',
    answers: [
      'After you push a larger value, the variable is wrong',
      'The variable cannot hold a minimum that is negative',
      'Updating the variable on each push takes O(n) time',
      'After you pop the minimum, you do not know the next one',
    ],
    correct: 3,
    explanation:
      'Push 2, then 1, then pop. The variable says 1, but 1 is gone. To find 2 you would have to scan the stack. A second stack remembers the older minimums. Pushes are no problem for a single variable.',
  },
  {
    question: 'You push 5, 3, 7 and 3. What is in `minStack`, from bottom to top?',
    difficulty: 'Medium',
    answers: ['`[5, 3]`', '`[5, 3, 7, 3]`', '`[5, 3, 3, 3]`', '`[3, 3, 5, 7]`'],
    correct: 2,
    explanation:
      'Each push adds the smaller of the new value and the old minimum. That gives 5, 3, 3, 3. This version adds an entry on every push, so both stacks always have the same height.',
    solution: 'Two stacks',
  },
  {
    question: 'You forget to pop `minStack` in the `pop` call. What can go wrong?',
    difficulty: 'Medium',
    answers: [
      '`getMin` can return a value larger than the minimum',
      '`getMin` can return a value that is no longer there',
      '`top` can return a value that was already removed',
      '`push` can store a value in the wrong stack',
    ],
    correct: 1,
    explanation:
      'Push 2, push 1, pop. The stack holds only 2, but the top of `minStack` is still 1. So `getMin` returns 1. The old entries only ever make the result too small, never too large.',
    solution: 'Two stacks',
  },
  {
    question:
      'To save space, you push to `minStack` only if `val <= min`, and pop it only if the popped value equals the minimum. Why `<=` and not `<`?',
    difficulty: 'Hard',
    answers: [
      'A repeated minimum needs one entry for each copy',
      'The first value would not be pushed with `<`',
      'The minimum would be lost when a larger value comes',
      'Both stacks must always have the same height',
    ],
    correct: 0,
    explanation:
      'Push 3 and 3 again. With `<`, `minStack` holds only one 3. The first pop removes it, though a 3 is still in the stack. Then `getMin` has no right value. With `<=` there are two entries. The stacks can now have different heights.',
  },
  {
    question: 'Follow-up: you need `getMin` for a queue. Why can you not just store the minimum so far with each item?',
    difficulty: 'Hard',
    answers: [
      'Items leave from the back, so a new minimum can be gone',
      'A queue cannot store more than one value per item',
      'A queue would need O(n) time to add each new item',
      'Items leave from the front, so an old minimum can be gone',
    ],
    correct: 3,
    explanation:
      'In a stack, everything below an item stays as long as the item does. In a queue, the older items leave first. Take 1, then 5: the minimum stored with 5 is 1, but 1 leaves before 5. A deque that keeps possible minimums in order solves this.',
  },
];
