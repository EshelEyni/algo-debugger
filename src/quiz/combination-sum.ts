import type { QuizQuestion } from '../types/quiz';

export const combinationSum: QuizQuestion[] = [
  {
    question: 'After choosing `nums[i]`, the new start is `i` and not `i + 1`. Why?',
    difficulty: 'Easy',
    answers: [
      'The numbers must stay in sorted order',
      'The same number may be used again',
      'The total must not pass the target',
      'The empty combination must be included',
    ],
    correct: 1,
    explanation:
      'The task allows any number of copies. With `nums = [2, 5, 6, 9]` and target 9, the answer `[2, 2, 5]` uses 2 twice. A start of `i + 1` would move past the 2 at once.',
    solution: 'Backtracking (a stack)',
  },
  {
    question: 'The target is 20 and the smallest number is 3. What is the largest size that a combination can have?',
    difficulty: 'Easy',
    answers: ['6', '7', '3', '20'],
    correct: 0,
    explanation:
      'Each number adds at least 3. Six numbers add at least 18, and seven add at least 21, which is too much. So the depth of the search is at most target / smallest number, rounded down.',
  },
  {
    question: 'You change the loop to try every number each time, not only those from `start` on. What changes in the result?',
    difficulty: 'Medium',
    answers: [
      'Each number is used at most once in a combination',
      'Combinations with repeated numbers are lost',
      'The same combination appears in several orders',
      'Some totals become larger than the target',
    ],
    correct: 2,
    explanation:
      'The search could then pick 2 and then 5, or 5 and then 2. Both `[2, 5]` and `[5, 2]` would be recorded, but they are the same combination. The start index allows only one order.',
    solution: 'Backtracking (a stack)',
  },
  {
    question: 'Why would both solutions fail if `nums` contained 0?',
    difficulty: 'Medium',
    answers: [
      'Adding 0 makes the sum larger than the target',
      '0 counts as false, so the code always skips it',
      '0 must be the first number, but `nums` is not sorted',
      'Adding 0 never changes the sum, so the code never ends',
    ],
    correct: 3,
    explanation:
      'You can add 0 forever without getting closer to the target. The stack gets a new item each time, so it never empties. In the second solution, `dp[s]` would grow while the loop reads it.',
  },
  {
    question: 'You make the loop over `s` go from the target down to `num`. What changes?',
    difficulty: 'Medium',
    answers: [
      'Each combination is found twice',
      'Each number is used at most once',
      'Only combinations of equal numbers are found',
      'Nothing changes in the result',
    ],
    correct: 1,
    explanation:
      'Going down, `dp[s - num]` has not been updated for `num` yet. So its combinations do not contain `num`, and only one copy can be added. Going up, `dp[s - num]` may already contain `num`, which allows repeats.',
    solution: 'Build up by sum',
  },
  {
    question: 'You swap the loops: `s` is now outside, and `num` is inside. What is the result for `nums = [2, 5]` and target 7?',
    difficulty: 'Hard',
    answers: ['`[2, 5]` and `[5, 2]`', '`[2, 5]` only', '`[5, 2]` only', 'No combination at all'],
    correct: 0,
    explanation:
      '`dp[2]` holds `[2]` and `dp[5]` holds `[5]`. At `s = 7`, the code adds 5 to `[2]` and 2 to `[5]`. With the numbers outside, 2 is finished before 5 starts, so only one order is built.',
    solution: 'Build up by sum',
  },
  {
    question: 'Follow-up: you need only the number of combinations, not the combinations. What is the best change?',
    difficulty: 'Hard',
    answers: [
      'Count the items that the stack solution pops, which needs O(1) space',
      'Return the size of `dp[target]`, which lowers the space to O(n)',
      'Store a count in each `dp[s]`, which needs O(t) space',
      'Keep a Set of all the combinations, which needs O(t) space',
    ],
    correct: 2,
    explanation:
      'For each `num`, add `dp[s - num]` to `dp[s]`, and start with `dp[0] = 1`. The time drops to O(n · t), because no lists are copied. Taking the size of `dp[target]` gives the right number, but all the lists are still built.',
  },
];
