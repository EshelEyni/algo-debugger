import type { QuizQuestion } from '../types/quiz';

export const jumpGameIi: QuizQuestion[] = [
  {
    question: 'Why does `dp` start with infinity in every cell but the first?',
    difficulty: 'Easy',
    answers: [
      'So that the loops skip indexes with no jumps',
      'So that the last index is always reached last',
      'So that the first real count is always smaller',
      'So that an index can never be updated twice',
    ],
    correct: 2,
    explanation:
      'The code keeps the smaller of the old value and the new count. Infinity means "no way found yet", so any real count replaces it. If the cells started at 0, the minimum would stay 0.',
    solution: 'DP array',
  },
  {
    question: 'What does `end` hold?',
    difficulty: 'Easy',
    answers: [
      'The last index that `jumps` jumps can reach',
      'The last index of the whole array',
      'The index where the next jump starts',
      'The index with the longest jump so far',
    ],
    correct: 0,
    explanation:
      'All indexes up to `end` can be reached with `jumps` jumps. When `i` gets there, we need one more jump to go on. The jump itself may start earlier in the window, not at `end`.',
    solution: 'Greedy windows',
  },
  {
    question: 'For which arrays does the DP array solution do the most work?',
    difficulty: 'Easy',
    answers: [
      'Every index can jump just one step',
      'Only index 0 can jump to the end',
      'Most indexes can jump to the end',
      'Most indexes are 0, except the first',
    ],
    correct: 2,
    explanation:
      'The inner loop visits each index that `i` can reach. If most indexes reach the end, this is about n²/2 steps in total. If each jump is 1, the inner loop runs once per index, so the work is O(n).',
    solution: 'DP array',
  },
  {
    question: 'For `nums = [2, 3, 1, 1, 4]`, at which values of `i` does `jumps` grow?',
    difficulty: 'Medium',
    answers: ['0 and 1', '1 and 4', '0, 2 and 4', '0 and 2'],
    correct: 3,
    explanation:
      'At `i = 0`, `i` equals `end`, so `jumps` becomes 1 and `end` becomes 2. At `i = 2`, `jumps` becomes 2 and `end` becomes 4. The best path jumps from index 1, but the code counts that jump only when the window ends.',
    solution: 'Greedy windows',
  },
  {
    question: 'The code never decides which index to jump from. Why is the count still right?',
    difficulty: 'Medium',
    answers: [
      'Every index in the window reaches `farthest`',
      'Some index in the window does reach `farthest`',
      'The best jump always starts at the end of the window',
      'The number of jumps depends only on the array length',
    ],
    correct: 1,
    explanation:
      '`farthest` is the best reach of all indexes in the window. We can choose the one that gives it, and all of them cost the same number of jumps. So the next window really ends at `farthest`. We need only the count, not the path.',
    solution: 'Greedy windows',
  },
  {
    question: 'You let the loop run through the last index too. What can happen?',
    difficulty: 'Hard',
    answers: [
      'The result can be one too high',
      'The result can be one too low',
      'The loop can read past the array',
      'Nothing, the result never changes',
    ],
    correct: 0,
    explanation:
      'If the last index is also the end of a window, `i` equals `end` there and `jumps` grows again. For `nums = [1, 0]`, the code would return 2, but one jump is enough. No jump is needed from the last index.',
    solution: 'Greedy windows',
  },
  {
    question: 'Follow-up: the last index may be out of reach. How can the greedy code notice this?',
    difficulty: 'Hard',
    answers: [
      'At the end of a window, `farthest` is still `i`',
      'At some index in a window, `nums[i]` is 0',
      'At the end of the loop, `jumps` is still 0',
      'At some index, `farthest` passes the last index',
    ],
    correct: 0,
    explanation:
      'If `farthest` equals `i` at the end of a window, no index in it leads any further. So we are stuck. A 0 alone proves nothing: in `[2, 0, 1]`, we jump over it. If `jumps` stays 0, the array has only one item.',
    solution: 'Greedy windows',
  },
];
