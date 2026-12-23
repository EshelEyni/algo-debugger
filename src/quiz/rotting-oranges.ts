import type { QuizQuestion } from '../types/quiz';

export const rottingOranges: QuizQuestion[] = [
  {
    question: 'Which grid gives `-1`?',
    difficulty: 'Easy',
    answers: ['`[[2, 1, 1]]`', '`[[0, 2, 0]]`', '`[[2, 0, 1]]`', '`[[0, 0, 0]]`'],
    correct: 2,
    explanation:
      'The empty cell blocks the way, so the fresh fruit never rots. `[[2, 1, 1]]` takes 2 minutes. The other two have no fresh fruit at the start, so the answer is 0.',
  },
  {
    question: 'What does the counter `fresh` tell the code at the end?',
    difficulty: 'Easy',
    answers: ['If any fruit is still fresh', 'How many minutes have passed', 'Which cells never got rotten', 'How many cells were visited'],
    correct: 0,
    explanation:
      '`fresh` goes down by 1 each time a fruit rots. If it ends at 0, all the fruit is rotten. The code learns this without a new scan of the grid.',
    solution: 'BFS from all rotten',
  },
  {
    question: 'Why does the scan collect cells in a list first, and rot them only after the scan?',
    difficulty: 'Medium',
    answers: [
      'So that a fruit with two rotten neighbors rots only once',
      'So that the scan does not visit the same cell twice',
      'So that the code can count the fresh fruit that is left',
      'So that new rotten fruit does not spread in the same minute',
    ],
    correct: 3,
    explanation:
      'Take `[[2, 1, 1, 1]]`. If each fruit rotted at once, the scan would go left to right and rot all three in one minute. The right answer is 3.',
    solution: 'Simulate each minute',
  },
  {
    question: 'What happens if you remove `fresh > 0` from the loop condition?',
    difficulty: 'Medium',
    answers: [
      'The loop never ends, because the queue is never empty',
      'The result is one minute too high in many cases',
      'The result is `-1` even if all the fruit gets rotten',
      'The first rotten fruit is added to the queue twice',
    ],
    correct: 1,
    explanation:
      'The fruit that rots last is still in the queue. One more round would run, rot nothing, and add a minute. For `[[2, 1]]` the result would be 2, not 1.',
    solution: 'BFS from all rotten',
  },
  {
    question: 'Which grid makes this solution scan the grid the most times for its size?',
    difficulty: 'Medium',
    answers: [
      'A long winding path of fruit with a rotten end',
      'A full grid of fresh fruit with a rotten center',
      'A grid where every fruit is rotten from the start',
      'A grid of fresh fruit with no rotten fruit at all',
    ],
    correct: 0,
    explanation:
      'On a path, only one fruit rots per minute. So the number of scans grows with m · n, and each scan costs O(m · n). In a full grid, the rot spreads in all directions, so it needs at most about m + n minutes.',
    solution: 'Simulate each minute',
  },
  {
    question: 'You drop the second list and use one queue, taking cells from the front. What must each queue entry also store?',
    difficulty: 'Hard',
    answers: [
      'The number of fresh fruits still left',
      'The cell that made this fruit rotten',
      'The minute when the fruit got rotten',
      'The number of its fresh neighbors',
    ],
    correct: 2,
    explanation:
      'The second list marks where one minute ends and the next begins. With one queue, that border is lost. If each entry has its minute, a neighbor gets that minute plus 1, and the last one is the answer.',
    solution: 'BFS from all rotten',
  },
  {
    question: 'You delete the line that sets a neighbor to 2, but keep the rest. What does `grid = [[2, 1, 2]]` return?',
    difficulty: 'Hard',
    answers: ['`1`', '`-1`', '`0`', '`2`'],
    correct: 1,
    explanation:
      'Both rotten fruits see the middle fruit as fresh. So `fresh` goes from 1 to 0, then to -1. The loop stops, and `fresh` is not 0, so the code returns -1. The right answer is 1.',
    solution: 'BFS from all rotten',
  },
];
