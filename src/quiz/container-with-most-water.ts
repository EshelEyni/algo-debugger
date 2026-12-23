import type { QuizQuestion } from '../types/quiz';

export const containerWithMostWater: QuizQuestion[] = [
  {
    question: 'One bar has height 3 at index 2. Another has height 8 at index 6. How much water do they hold?',
    difficulty: 'Easy',
    answers: ['32', '15', '20', '12'],
    correct: 3,
    explanation:
      'The shorter bar sets the water level, so the height is 3. The width is 6 - 2 = 4. The area is 3 · 4 = 12. With the taller bar you would get 32, but the water would spill over the short side.',
  },
  {
    question: 'What are the time and space of the brute force solution?',
    difficulty: 'Easy',
    answers: ['O(n²) time, O(n) space', 'O(n) time, O(1) space', 'O(n log n) time, O(1) space', 'O(n²) time, O(1) space'],
    correct: 3,
    explanation:
      'The two loops check about n²/2 pairs of bars. The code keeps only the best area and the two indexes, so the extra space is O(1).',
    solution: 'Brute force',
  },
  {
    question: 'Why does the code always move the pointer at the shorter bar?',
    difficulty: 'Medium',
    answers: [
      'The shorter bar cannot do better with any closer bar',
      'The shorter bar cannot be part of the best container',
      'The taller bar is always part of the best container',
      'The next bar on the shorter side is always taller',
    ],
    correct: 0,
    explanation:
      'The shorter bar limits the level, and every closer partner makes the container narrower. So its current area is the best it can still get. That area is already saved, so the bar can go. It may well be part of the best answer.',
    solution: 'Two pointers',
  },
  {
    question: 'The two bars have the same height. The code moves `l`. What if it moved `r` instead?',
    difficulty: 'Medium',
    answers: [
      'The result could be too small',
      'The result could be too large',
      'The final result would be the same',
      'The loop would never end',
    ],
    correct: 2,
    explanation:
      'Both bars set the same level. Neither of them can hold more with a closer partner. A better container needs two other bars, so you may drop either one.',
    solution: 'Two pointers',
  },
  {
    question: 'There are n bars. How many times does the `while` loop run?',
    difficulty: 'Medium',
    answers: ['Always n / 2 times', 'Always n - 1 times', 'Between n / 2 and n - 1 times', 'It depends on the heights'],
    correct: 1,
    explanation:
      'The pointers start n - 1 apart. Each step moves exactly one of them by one place. The loop ends when they meet, so it takes n - 1 steps. The heights decide only which pointer moves.',
    solution: 'Two pointers',
  },
  {
    question: 'You change `heights[l] <= heights[r]` to `heights[l] >= heights[r]`. What does the function return for `[1, 5, 5]`?',
    difficulty: 'Hard',
    answers: ['5', '2', '10', '1'],
    correct: 1,
    explanation:
      'The first area is 1 · 2 = 2. Now the code moves the taller bar, so `r` goes left. The next area is 1 · 1 = 1, and the loop ends. It never sees the best pair, the two bars of height 5 with area 5.',
    solution: 'Two pointers',
  },
  {
    question: 'After each move, you also skip bars that are not taller than the bar you just left. What is the effect?',
    difficulty: 'Hard',
    answers: [
      'Same result, and the time drops to O(log n)',
      'Wrong result if the best bar is a short one',
      'Wrong result if several bars are equally tall',
      'Same result, fewer areas to compute, still O(n)',
    ],
    correct: 3,
    explanation:
      'A bar that is no taller and also closer cannot beat the area you already saved. So it is safe to skip. But the pointers still pass over the bars one by one, so the time is still O(n).',
    solution: 'Two pointers',
  },
];
