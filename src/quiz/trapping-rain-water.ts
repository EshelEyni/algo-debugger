import type { QuizQuestion } from '../types/quiz';

export const trappingRainWater: QuizQuestion[] = [
  {
    question: 'A bar has height 1. The tallest bar to its left is 5, and the tallest to its right is 3. How much water is above it?',
    difficulty: 'Easy',
    answers: ['4', '3', '2', '6'],
    correct: 2,
    explanation:
      'Water rises to the lower of the two walls, which is 3. The bar itself takes 1 of that. So 3 - 1 = 2. Above 3, the water would run off to the right.',
  },
  {
    question: 'Why does the code fill `rightMax` from right to left?',
    difficulty: 'Easy',
    answers: [
      'Each value needs the one to its right',
      'Each value needs the one to its left',
      'The tallest bar is always on the right',
      'It must not overwrite `leftMax`',
    ],
    correct: 0,
    explanation:
      '`rightMax[i]` is the larger of `rightMax[i + 1]` and `height[i]`. So the value at i + 1 must be ready first. That works only if you start at the right end.',
    solution: 'Prefix and suffix max',
  },
  {
    question: '`leftMax[i]` and `rightMax[i]` both include bar i itself. Why is that useful?',
    difficulty: 'Medium',
    answers: [
      'The two arrays can share the same memory',
      'The first and last bars can then hold water',
      'The water above a bar can never be negative',
      'The tallest bar is then counted only once',
    ],
    correct: 2,
    explanation:
      'Both values are at least `height[i]`, so the smaller one minus `height[i]` is at least 0. If you left bar i out, a peak like the 5 in `[1, 5, 1]` would give 1 - 5 = -4. You would then need an extra check.',
    solution: 'Prefix and suffix max',
  },
  {
    question: 'If `leftMax < rightMax`, the code works out the water on the left side. Why is it safe not to know the whole right side?',
    difficulty: 'Medium',
    answers: [
      'A wall at least as tall as `rightMax` stands on the right',
      'All the bars between `l` and `r` are lower than `leftMax`',
      'The right side was already filled in an earlier step',
      'The right side cannot hold any water at this point',
    ],
    correct: 0,
    explanation:
      'The water level is set by the lower side. A bar of height `rightMax` is already known on the right. Unknown bars could only make that wall taller. So `leftMax` is the limit for this side.',
    solution: 'Two pointers',
  },
  {
    question: 'The two pointers solution runs on `[3, 0, 1, 2]`. How many times does `l` move?',
    difficulty: 'Medium',
    answers: ['1', '2', '3', '0'],
    correct: 3,
    explanation:
      '`leftMax` is 3, and `rightMax` starts at 2. So `leftMax < rightMax` is never true, and only `r` moves. It adds 1 and then 2, for a total of 3.',
    solution: 'Two pointers',
  },
  {
    question:
      'Follow-up: the input is a 2D grid of heights. Why is it not enough to take the lowest of the tallest walls in the four directions?',
    difficulty: 'Hard',
    answers: [
      'Water in a grid can also flow up a wall',
      'Water can run out along a path that turns',
      'The four walls always have the same height',
      'Each cell would be counted four times',
    ],
    correct: 1,
    explanation:
      'Straight lines do not show every way out. A cell can have tall walls in all four directions, while water leaves around a corner. The usual solution starts at the border and moves inward with a min-heap, always from the lowest wall.',
  },
  {
    question:
      'Another solution keeps a stack of bars whose heights go down. A taller bar arrives, and the code pops a bar. What water does it add for this pop?',
    difficulty: 'Hard',
    answers: [
      'All the water that will ever stand above the popped bar',
      'A flat layer between the new bar and the bar now on top',
      'All the water between the new bar and the first bar',
      'A single column of water above the new bar',
    ],
    correct: 1,
    explanation:
      'The popped bar is the floor. The new bar and the bar now on top of the stack are the walls. The layer reaches up to the lower wall and is as wide as the gap between them. Later pops can add more layers above it.',
  },
];
