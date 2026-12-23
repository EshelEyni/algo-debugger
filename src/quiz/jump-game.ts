import type { QuizQuestion } from '../types/quiz';

export const jumpGame: QuizQuestion[] = [
  {
    question: 'What does `goal` hold during the loop?',
    difficulty: 'Easy',
    answers: [
      'The farthest index that you can reach from index 0',
      'The leftmost index found so far that can reach the end',
      'The next index where you will land after a jump',
      'The number of steps that are left to the last index',
    ],
    correct: 1,
    explanation:
      'The loop goes backward from the end. Each time index `i` can reach `goal`, `i` becomes the new goal. At the end, the question is only whether index 0 is such an index.',
    solution: 'Greedy goal',
  },
  {
    question: 'What do both solutions return for `nums = [0]`?',
    difficulty: 'Easy',
    answers: [
      '`true`, since you already stand on the last index',
      '`false`, since you cannot jump from index 0',
      '`false`, since the loop has no index to check',
      'An error, since index -1 does not exist',
    ],
    correct: 0,
    explanation:
      'Index 0 is also the last index, so no jump is needed. In the marks solution, `reach[0]` is true. In the greedy solution, `goal` starts at 0 and the loop does not run.',
  },
  {
    question: 'What breaks if you remove the check that skips an index with `reach[i]` false?',
    difficulty: 'Medium',
    answers: [
      'It can return `false` when the end is in reach',
      'It can mark indexes past the end of the array',
      'It can return `true` when the end is out of reach',
      'Nothing breaks, but the code does more work',
    ],
    correct: 2,
    explanation:
      'You cannot jump from a place that you never reach. Take `[0, 1, 0]`. You are stuck at index 0. Without the check, index 1 still marks index 2, and the code returns `true`.',
    solution: 'Reachable marks',
  },
  {
    question: 'Which values does `goal` take for `nums = [3, 1, 0, 2, 0]`?',
    difficulty: 'Medium',
    answers: ['4, 3, 1, 0', '4, 3, 0', '4, 3, 2, 0', '4, 0'],
    correct: 1,
    explanation:
      '`goal` starts at 4. Index 3 reaches 5, so `goal` becomes 3. Index 2 reaches 2, and index 1 reaches 2. Both miss 3. Index 0 reaches 3, so `goal` becomes 0 and the result is `true`.',
    solution: 'Greedy goal',
  },
  {
    question: 'Why does the check use `>=`, and not only equality with `goal`?',
    difficulty: 'Medium',
    answers: [
      'You may jump past `goal` and then walk back to it',
      'You may add up several jumps to land on `goal`',
      'You may reach `goal` only when it is the last index',
      'You may jump less than `nums[i]` and land on `goal`',
    ],
    correct: 3,
    explanation:
      '`nums[i]` is the longest jump, not the only one. If index `i` can reach past `goal`, a shorter jump lands on it exactly. With equality only, `[2, 1, 0]` would return `false`, because index 0 reaches 2 while `goal` is 1.',
    solution: 'Greedy goal',
  },
  {
    question: 'You scan forward instead, and keep `farthest`, the farthest index you can reach so far. When do you know the answer is `false`?',
    difficulty: 'Hard',
    answers: [
      'When `nums[i]` is equal to 0',
      'When `farthest` is equal to `i`',
      'When `farthest` does not grow at `i`',
      'When `i` is greater than `farthest`',
    ],
    correct: 3,
    explanation:
      'If `i > farthest`, no earlier index can bring you to `i`, so you are stuck before it. A 0 is no problem if an earlier jump goes past it. If `farthest` equals `i`, you can still stand on `i` and jump from there.',
    solution: 'Greedy goal',
  },
  {
    question: 'Follow-up: now you must jump exactly `nums[i]` steps. Is it enough to change `>=` to an equality check?',
    difficulty: 'Hard',
    answers: [
      'No, each index now has more than one place to land',
      'No, `i` may land on a good index other than `goal`',
      'Yes, since each index now has only one place to land',
      'Yes, since `goal` is still the closest good index',
    ],
    correct: 1,
    explanation:
      'Take `[2, 1, 0]`. Index 1 jumps to 2, so `goal` becomes 1. Index 0 jumps straight to 2, which is the end. But the code compares 2 with `goal = 1` and returns `false`. We must now remember every good index, not only the leftmost one.',
    solution: 'Greedy goal',
  },
];
