import type { QuizQuestion } from '../types/quiz';

export const largestRectangleInHistogram: QuizQuestion[] = [
  {
    question: 'What sets the height of the largest rectangle that covers bars `i` to `j`?',
    difficulty: 'Easy',
    answers: [
      'The shortest bar in the range',
      'The tallest bar in the range',
      'The first bar of the range',
      'The average height in the range',
    ],
    correct: 0,
    explanation:
      'The rectangle must fit under every bar in the range. For the heights 7, 1, 7, it can only be 1 high. That is why the code keeps the minimum.',
    solution: 'Brute force',
  },
  {
    question: 'What are the time and space of the brute force solution?',
    difficulty: 'Easy',
    answers: ['O(n³) time, O(1) space', 'O(n²) time, O(n) space', 'O(n²) time, O(1) space', 'O(n log n) time, O(1) space'],
    correct: 2,
    explanation:
      'There are about n²/2 ranges. The code updates the minimum as `j` grows, so each range costs only O(1). Finding the minimum again for each range would give O(n³).',
    solution: 'Brute force',
  },
  {
    question: 'A bar was just popped, and the stack is not empty. What is the new top?',
    difficulty: 'Medium',
    answers: [
      'The nearest taller bar on its left',
      'The nearest shorter bar on its left',
      'The shortest bar seen so far',
      'The bar directly to its left',
    ],
    correct: 1,
    explanation:
      'The heights on the stack rise from bottom to top, so the bar below is shorter. Every bar between the two was at least as tall as the popped bar. So the rectangle can stretch left until that shorter bar.',
    solution: 'Monotonic stack',
  },
  {
    question: 'Why does the loop run one extra step with height 0?',
    difficulty: 'Medium',
    answers: [
      'To give the last bar a width of at least 1',
      'To stop the code from reading past the array',
      'To make the code work for an empty array',
      'To pop the bars that are still on the stack',
    ],
    correct: 3,
    explanation:
      "A bar's area is computed only when the bar is popped. For `[1, 3, 7]`, no bar is popped inside the array. Without the extra step, the answer would be 0 and not 7.",
    solution: 'Monotonic stack',
  },
  {
    question: 'Which input makes the stack grow the most?',
    difficulty: 'Medium',
    answers: [
      'Bars that are tall and short in turn',
      'Bars that all have the same height',
      'Bars that get taller from left to right',
      'Bars that get shorter from left to right',
    ],
    correct: 2,
    explanation:
      'A bar stays on the stack until a bar that is not taller comes. If every bar is taller than the last, nothing is popped and all n indexes wait. With falling or equal bars, each new bar pops the one before it.',
    solution: 'Monotonic stack',
  },
  {
    question: 'Why is the width `i - left - 1` and not `i - top`?',
    difficulty: 'Hard',
    answers: [
      '`i - top` would also count bar `i`, which is too short',
      'Bars between `left` and `top` are tall enough too',
      '`top` is the height of the bar, not its index',
      '`i - top` would be 0 for the last bar in the array',
    ],
    correct: 1,
    explanation:
      'For `[2, 5, 6, 3, 1]`, the 3 is popped at the 1. The bars 5 and 6 were popped earlier, but they belong to its rectangle. The width is 4 - 0 - 1 = 3. `i - top` would give only 1.',
    solution: 'Monotonic stack',
  },
  {
    question: 'For `[7, 1, 7, 2, 2, 4]`, the answer is 8. Which bar gives this area when it is popped?',
    difficulty: 'Hard',
    answers: ['The 2 at index 4', 'The 2 at index 3', 'The 4 at index 5', 'The 7 at index 2'],
    correct: 0,
    explanation:
      'The second 2 pops the first 2, which gives only 2 · 2 = 4. The second 2 stays until the end. Its rectangle covers indexes 2 to 5, so the area is 2 · 4 = 8. The last bar of an equal group gets the full width.',
    solution: 'Monotonic stack',
  },
];
