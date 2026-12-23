import type { QuizQuestion } from '../types/quiz';

export const climbingStairs: QuizQuestion[] = [
  {
    question: 'Why is `dp[i]` equal to `dp[i - 1] + dp[i - 2]`?',
    difficulty: 'Easy',
    answers: [
      'Every step doubles the number of ways to climb',
      'The last move onto step i starts one or two steps below',
      'Each way uses as many 1-steps as 2-steps',
      'Step i can be reached only by way of step `i - 1`',
    ],
    correct: 1,
    explanation:
      'Every way to reach step i ends with a 1-step from `i - 1` or a 2-step from `i - 2`. These two groups do not overlap, so we add their counts. For step 3 that gives 2 + 1 = 3.',
    solution: 'DP array',
  },
  {
    question: 'What does `dp[0] = 1` mean?',
    difficulty: 'Easy',
    answers: [
      'There is one way to be at the start: do nothing',
      'The staircase has at least one step',
      'The first move must be a single step',
      'One step has already been climbed',
    ],
    correct: 0,
    explanation:
      'We already stand at step 0, so there is one way to be there: make no move. It also makes `dp[2] = 1 + 1 = 2` right. The jump of 2 from the start is one of those two ways.',
    solution: 'DP array',
  },
  {
    question: 'What are the time and space of the two variables solution?',
    difficulty: 'Easy',
    answers: ['O(log n) time, O(1) space', 'O(2ⁿ) time, O(1) space', 'O(n) time, O(n) space', 'O(n) time, O(1) space'],
    correct: 3,
    explanation: 'The loop runs n - 1 times and does a fixed amount of work each time. It keeps only a few numbers, however large n is.',
    solution: 'Two variables',
  },
  {
    question: 'At the start of pass `i`, what do `prev` and `cur` hold?',
    difficulty: 'Medium',
    answers: [
      'The step numbers `i - 2` and `i - 1` themselves',
      'The ways to reach steps `i - 1` and `i`',
      'The ways to reach steps `i - 2` and `i - 1`',
      'The ways to reach steps `i` and `i + 1`',
    ],
    correct: 2,
    explanation:
      'Before the first pass, `i` is 2, and the variables hold the ways for steps 0 and 1. The pass adds them to get the ways for step `i`. Then both variables move up one step.',
    solution: 'Two variables',
  },
  {
    question: 'Plain recursion returns `climb(n - 1) + climb(n - 2)`, with no memo. Why is it so slow?',
    difficulty: 'Medium',
    answers: [
      'It tries moves that are larger than two steps',
      'It solves the same steps again and again',
      'It must sort the ways before adding them',
      'It copies the whole staircase in every call',
    ],
    correct: 1,
    explanation:
      '`climb(n)` calls `climb(n - 2)`, and so does `climb(n - 1)`. This repeats at every level, so the number of calls grows exponentially. The DP solutions compute each step once.',
  },
  {
    question: 'Suppose each pass sets `prev = cur` first, and only then adds `prev + cur`. What is returned for n = 5?',
    difficulty: 'Hard',
    answers: [
      '16, because `cur` doubles in each pass',
      '8, because the order does not matter',
      '1, because `cur` never changes',
      '5, because `cur` grows by 1 in each pass',
    ],
    correct: 0,
    explanation:
      'After `prev = cur`, the sum is `cur + cur`. There are four passes for n = 5, so `cur` goes 1, 2, 4, 8, 16. The correct answer is 8. This is why the code computes the sum before it shifts the variables.',
    solution: 'Two variables',
  },
  {
    question: 'Follow-up: you may now climb 1, 2 or 3 steps at a time. How does the DP change?',
    difficulty: 'Hard',
    answers: [
      'Replace `dp[i - 2]` with `dp[i - 3]`, and keep both bases',
      'Multiply `dp[i - 1]` by 3, and keep both bases',
      'Add `dp[i - 3]` to the sum, and set `dp[2] = 2` as a base',
      'Add `dp[i - 3]` to the sum, and set `dp[0] = 3` as a base',
    ],
    correct: 2,
    explanation:
      'The last move can now start from three places, so the sum has three terms. The first loop value becomes i = 3, so `dp[2]` must be set by hand. Step 2 has two ways: 1 + 1 and 2.',
  },
];
