import type { QuizQuestion } from '../types/quiz';

export const maximumSubarray: QuizQuestion[] = [
  {
    question: 'Why does `best` start as `nums[0]`, and not as 0?',
    difficulty: 'Easy',
    answers: [
      'If the array is empty, the code must return its first item',
      'If all numbers are negative, 0 would be a wrong answer',
      'If `nums[0]` is the largest number, the loop would miss it',
      'If `best` were 0, the loops would have to start at index 1',
    ],
    correct: 1,
    explanation:
      'The subarray cannot be empty. For `nums = [-1]`, the answer is -1. If `best` started at 0, no sum would beat it, and the code would return 0.',
  },
  {
    question: 'There are O(n²) subarrays, and each can have up to `n` numbers. Why is the brute force O(n²), and not O(n³)?',
    difficulty: 'Easy',
    answers: [
      'It skips every subarray that starts with a negative number',
      'It checks only the subarrays with at least two numbers',
      'It stops the inner loop when the sum falls below `best`',
      'It gets each sum by adding one number to the last sum',
    ],
    correct: 3,
    explanation:
      'For a fixed `i`, the sum of `nums[i..j]` is the sum of `nums[i..j - 1]` plus `nums[j]`. So each subarray costs O(1). A third loop that adds the numbers again would make it O(n³).',
    solution: 'Brute force',
  },
  {
    question: 'Why can the code drop a negative sum and start again at `i`?',
    difficulty: 'Medium',
    answers: [
      'Any subarray that goes on is larger without that part',
      'A subarray with the largest sum has no negative numbers',
      'The largest sum must start right after a negative number',
      'The dropped part was too short to hold the largest sum',
    ],
    correct: 0,
    explanation:
      'Adding a negative number makes a sum smaller. So a run with a negative sum only hurts what comes next. Single negative numbers are fine: in `[4, -1, 5]`, the best subarray is the whole array.',
    solution: 'Kadane',
  },
  {
    question: 'What are `sum` (`total` in Python) and `best` at the end for `nums = [4, -1, 2, -7, 3]`?',
    difficulty: 'Medium',
    answers: ['Running sum 1, `best` 5', 'Running sum 5, `best` 5', 'Running sum 3, `best` 5', 'Running sum 3, `best` 4'],
    correct: 2,
    explanation:
      'The running sums are 4, 3, 5, -2. Then -2 is dropped, and the last sum is 3. `best` keeps the 5 from `[4, -1, 2]`. Without the reset, the last sum would be 1.',
    solution: 'Kadane',
  },
  {
    question: 'You must also return where the best subarray starts and ends. What is the right change?',
    difficulty: 'Medium',
    answers: [
      'Save `start` and `i` each time the sum is reset',
      'Use the last `start` and the last index',
      'Save `start` and `i` each time `best` grows',
      'Use the last `start` and the index of the largest number',
    ],
    correct: 2,
    explanation:
      'The run that ends the loop may not be the best one. In `[5, -9, 1]`, `start` ends at 2, but the best subarray is `[5]` at index 0. So we save both ends at the moment when we find a better sum.',
    solution: 'Kadane',
  },
  {
    question: 'You move the check "if the sum is below 0, set it to 0". Now it is after adding `nums[i]`, but before `best` is updated. What breaks?',
    difficulty: 'Hard',
    answers: [
      'If all numbers are negative, the code returns 0',
      'If the first number is negative, it is counted twice',
      'If the sum is reset, the next number is skipped',
      'Nothing breaks, since only the order of steps changed',
    ],
    correct: 0,
    explanation:
      'For `nums = [-1]`, the sum becomes -1 and is set to 0. Then `best` becomes 0, but the answer is -1. If the check came after the update of `best`, the code would still be right.',
    solution: 'Kadane',
  },
  {
    question: 'Follow-up: the array is a circle, so a subarray may wrap from the end to the start. Which value gives the best sum that wraps?',
    difficulty: 'Hard',
    answers: [
      'The total sum minus the smallest single number',
      'The best normal sum plus the first number',
      'The best sum in the first half plus the best in the second',
      'The total sum minus the smallest subarray sum',
    ],
    correct: 3,
    explanation:
      'A subarray that wraps leaves out one block in the middle. To make the rest large, leave out the block with the smallest sum. Then take the larger of this and the normal result. If all numbers are negative, use only the normal result, because this one would leave nothing.',
    solution: 'Kadane',
  },
];
