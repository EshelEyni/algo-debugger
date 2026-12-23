import type { QuizQuestion } from '../types/quiz';

export const combinationSumIi: QuizQuestion[] = [
  {
    question: 'After choosing `nums[i]`, the next start is `i + 1`. Why?',
    difficulty: 'Easy',
    answers: [
      'Equal numbers must never be combined',
      'The next number must be strictly larger',
      'The first number was already tried alone',
      'Each element may be used only once',
    ],
    correct: 3,
    explanation:
      'A start of `i + 1` leaves the chosen element behind. Another element with the same value may still follow. So `[2, 2, 4]` is possible when the input has two 2s.',
    solution: 'Skip repeated choices',
  },
  {
    question: 'Why must the numbers be sorted for the check `nums[i] === nums[i - 1]` to work?',
    difficulty: 'Easy',
    answers: [
      'Sorting removes the numbers that appear twice',
      'Sorting puts the numbers that fit the target first',
      'Sorting puts equal numbers next to each other',
      'Sorting makes each number different from its neighbor',
    ],
    correct: 2,
    explanation:
      'The check looks only at the number just before. In `[2, 4, 2]` the two 2s are apart, so it would miss the repeat. After sorting they are neighbors.',
    solution: 'Skip repeated choices',
  },
  {
    question: 'This solution has a set to drop copies. Why does it still sort the numbers first?',
    difficulty: 'Medium',
    answers: [
      'Otherwise one combination could have two different keys',
      'Otherwise the set could not find a key in O(1)',
      'Otherwise some combinations would not be built',
      'Otherwise an element could be used more than once',
    ],
    correct: 0,
    explanation:
      'Take `[1, 2, 1]` and target 3. Without sorting, the search builds `1,2` and `2,1`. The keys differ, so the set keeps both, but they are the same combination. After sorting, both give `1,2`.',
    solution: 'Every subset, then dedupe',
  },
  {
    question: 'The code drops an item when its total is larger than the target. Which fact makes this safe, even without sorting?',
    difficulty: 'Medium',
    answers: [
      'All the numbers are different',
      'All the numbers are positive',
      'The numbers are in sorted order',
      'Each number is used only once',
    ],
    correct: 1,
    explanation:
      'When every number is positive, the total can only go up. So a total that is too large can never come back to the target. With a negative number and no sorting, `[5, -3]` and target 2 would lose the answer `[5, -3]`.',
    solution: 'Every subset, then dedupe',
  },
  {
    question: 'You rewrite the loop to go forward from `start`. At some `i`, the total plus `nums[i]` is larger than the target. What is the best thing to do?',
    difficulty: 'Medium',
    answers: [
      'Skip only this number, because a later one may fit',
      'Record the combination, because it cannot grow any more',
      'Empty the stack, because no other item can fit',
      'End the loop, because the later numbers are not smaller',
    ],
    correct: 3,
    explanation:
      'The numbers are sorted. If `nums[i]` is too large, then every number after it is too large as well. Skipping one number at a time gives the same result, but wastes steps.',
    solution: 'Skip repeated choices',
  },
  {
    question: 'You change the skip condition from `i > start` to `i > 0`. What goes wrong?',
    difficulty: 'Hard',
    answers: [
      'Every combination is found twice',
      'The first number is never used',
      'Combinations with two equal numbers are lost',
      'Combinations may pass the target',
    ],
    correct: 2,
    explanation:
      'Take `[2, 2, 4]` and target 8. After the first 2, `start` is 1. The second 2 equals the number before it, so the new check skips it, and `[2, 2, 4]` is never built. With `i > start`, the first choice at each step is always allowed.',
    solution: 'Skip repeated choices',
  },
  {
    question: '`candidates` holds twenty 1s and the target is 10. How often does the search reach the target?',
    difficulty: 'Hard',
    answers: ['1,048,576 times', '200 times', '1 time', '184,756 times'],
    correct: 3,
    explanation:
      'Each way to choose 10 of the 20 elements reaches the target. There are 184,756 such ways, and the set keeps only one. The other solution always takes the next equal number, so it builds `[1, 1, …]` only once.',
    solution: 'Every subset, then dedupe',
  },
];
