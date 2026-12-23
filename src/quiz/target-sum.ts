import type { QuizQuestion } from '../types/quiz';

export const targetSum: QuizQuestion[] = [
  {
    question: 'If you try every choice of signs for n numbers, how many expressions are there?',
    difficulty: 'Easy',
    answers: ['2ⁿ', 'n!', 'n²', '2n'],
    correct: 0,
    explanation:
      'Each number has two choices, `+` or `-`. The choices multiply: 2 · 2 · 2 … n times. For 20 numbers that is already more than a million.',
  },
  {
    question: 'What does the `ways` map store?',
    difficulty: 'Easy',
    answers: [
      'Each reachable sum → the index where it was reached',
      'Each number → how many times it appears in `nums`',
      'Each index → the sums that are reachable there',
      'Each reachable sum → how many sign choices give it',
    ],
    correct: 3,
    explanation: 'After `[2, 2]`, the map is `4 → 1`, `0 → 2`, `-4 → 1`. The sum 0 can be reached in two ways: +2 -2 and -2 +2.',
    solution: 'Sums map',
  },
  {
    question: 'Why is the map faster than trying every choice of signs?',
    difficulty: 'Medium',
    answers: [
      'The map finds the target before the last number',
      'Choices with a negative sum are thrown away',
      'Choices with the same sum are handled together',
      'Sums that are larger than `target` are skipped',
    ],
    correct: 2,
    explanation:
      'After some numbers, only the current sum matters, not how we got it. So many choices become one entry with a count. There are at most about 2 · total + 1 different sums, instead of 2ⁿ choices. Large sums must stay, because a later minus can bring them back.',
    solution: 'Sums map',
  },
  {
    question: 'In the subset count solution, what is `goal`?',
    difficulty: 'Medium',
    answers: [
      'The gap between `total` and `target`',
      'The sum of the numbers that get a plus',
      'The sum of the numbers that get a minus',
      'The number of values that get a plus',
    ],
    correct: 1,
    explanation:
      'Call the plus part P and the minus part N. Then P - N = `target` and P + N = `total`. Adding the two gives P = (`total` + `target`) / 2. So each subset with this sum is one valid choice of signs.',
    solution: 'Subset count',
  },
  {
    question: 'Why does the first check use the absolute value of `target`?',
    difficulty: 'Medium',
    answers: [
      'A very negative target would make `goal` negative',
      'A negative target has the same answer as 0',
      'A negative target would make the total odd',
      'A negative target can never be reached',
    ],
    correct: 0,
    explanation:
      'The sums go from -`total` to `total`. With `nums = [1]` and `target = -3`, `goal` would be -1, which is not a valid array index. A target like -1 is fine and can be reached here.',
    solution: 'Subset count',
  },
  {
    question: 'What does the subset count solution return for `nums = [0, 0, 1]` and `target = 1`?',
    difficulty: 'Hard',
    answers: [
      '1, because the zeros do not change the sum',
      '3, because each number adds one way',
      '2, because the two zeros count as one',
      '4, because each 0 can take either sign',
    ],
    correct: 3,
    explanation:
      '+0 and -0 give the same sum but are different expressions. So each 0 doubles the count: 2 · 2 = 4. In the code, for x = 0 the line becomes `dp[s] += dp[s]`. The loop goes down to s = 0, so `dp[0]` doubles too.',
    solution: 'Subset count',
  },
  {
    question: 'Why does the sums map solution build a new map for each number instead of changing `ways` directly?',
    difficulty: 'Hard',
    answers: [
      'The old sums must stay, and new ones must be kept apart from them',
      'The new map keeps its sums sorted, which makes lookups faster',
      'The old sums must go, and new ones must not use `x` again',
      'The new map uses less memory than the old one',
    ],
    correct: 2,
    explanation:
      'Every number must get a sign, so a sum without `x` is no longer valid. If you changed `ways` in place, the old sums would remain. The loop could also meet a sum that it had just added and apply `x` a second time. (In Python, adding keys during the loop raises an error.)',
    solution: 'Sums map',
  },
];
