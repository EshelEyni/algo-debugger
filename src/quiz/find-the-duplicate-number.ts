import type { QuizQuestion } from '../types/quiz';

export const findTheDuplicateNumber: QuizQuestion[] = [
  {
    question: 'The hash set solution finds the right number. Which rule of the problem does it break?',
    difficulty: 'Easy',
    answers: [
      'It changes the input array',
      'It needs more than one pass',
      'It fails if a number appears three times',
      'It uses more than O(1) extra space',
    ],
    correct: 3,
    explanation:
      'The set can grow to about n numbers, so the extra space is O(n). The problem allows only O(1). The solution never writes to the array, and it returns at the first repeat.',
    solution: 'Hash set',
  },
  {
    question: 'The fast and slow solution reads the array as a linked list. Which node comes after node `i`?',
    difficulty: 'Easy',
    answers: [
      'The node at index `nums[i]`',
      'The node at index `i + 1`',
      'The node at index `nums[i] + 1`',
      'The next node with the same value',
    ],
    correct: 0,
    explanation: 'Each value is used as a pointer to an index. With `nums = [3, 1, 3, 4, 2]`, node 0 leads to node 3, and node 3 leads to node 4.',
    solution: 'Fast and slow',
  },
  {
    question: 'Why is the duplicate number the place where the cycle starts?',
    difficulty: 'Medium',
    answers: [
      'It is the only index that points to itself',
      'It is the biggest value, so the walk ends there',
      'Two indexes hold it, so two nodes lead to it',
      'Fast skips all values that appear only once',
    ],
    correct: 2,
    explanation:
      'A cycle starts at a node that you can enter from two sides: from the path before it and from the cycle itself. Two nodes can lead to the same index only if two places in the array hold that value.',
    solution: 'Fast and slow',
  },
  {
    question: 'Take `nums = [3, 1, 3, 4, 2]`. At which index do slow and fast meet at the end of phase 1?',
    difficulty: 'Medium',
    answers: ['`3`', '`2`', '`4`', '`0`'],
    correct: 1,
    explanation:
      'Slow goes 3, 4, 2. Fast goes 4, 3, 2. They meet at index 2, but the duplicate is 3. So the meeting point is not the answer, and phase 2 is still needed.',
    solution: 'Fast and slow',
  },
  {
    question: 'Why does the walk start at index 0 and not at index 1?',
    difficulty: 'Medium',
    answers: [
      'Index 0 always holds the duplicate number',
      'Index 1 may be past the end of the array',
      'Index 0 always holds the smallest number',
      'No value is 0, so index 0 is never in the cycle',
    ],
    correct: 3,
    explanation:
      'Nothing points to index 0, so the walk must enter the cycle from outside. That entry is the duplicate. Index 1 can be a bad start: in `[3, 1, 3, 4, 2]`, index 1 points to itself, and the code would return 1.',
    solution: 'Fast and slow',
  },
  {
    question: 'In phase 2, both pointers move one step at a time. Why do they first meet at the start of the cycle?',
    difficulty: 'Hard',
    answers: [
      'The meeting point is always halfway around the cycle, and slow2 needs half a lap to get there',
      'The cycle is always as long as the path before it, so both pointers walk one full lap',
      'From 0 and from the meeting point, it is the same number of steps, give or take full laps',
      'Slow starts one step behind slow2 and gains one step on it in every round of the loop',
    ],
    correct: 2,
    explanation:
      'In phase 1, fast walked twice as far as slow. The extra distance is a whole number of laps, so slow also walked whole laps in total. If slow now takes as many steps as there are from 0 to the cycle start, it lands on the cycle start too.',
    solution: 'Fast and slow',
  },
  {
    question: 'Follow-up: you binary search the answer from 1 to n. For each middle value, you count how many numbers are less than or equal to it. What does this cost?',
    difficulty: 'Hard',
    answers: ['O(n log n) time, O(1) space', 'O(log n) time, O(1) space', 'O(n) time, O(1) space', 'O(n log n) time, O(n) space'],
    correct: 0,
    explanation:
      'There are about log n steps, and each step reads all the numbers to count them. Only a few variables are needed. This also keeps the array unchanged, but it is slower than the O(n) of fast and slow.',
  },
];
