import type { QuizQuestion } from '../types/quiz';

export const maxAreaOfIsland: QuizQuestion[] = [
  {
    question: 'What does `area` hold while the inner `while` loop runs?',
    difficulty: 'Easy',
    answers: [
      'The size of the biggest island found so far',
      'The cells of this island counted so far',
      'The number of islands found so far',
      'The cells that still wait to be explored',
    ],
    correct: 1,
    explanation:
      'Each cell taken out of the queue or stack adds 1 to `area`. When nothing is left, `area` is the full size of this island. Only then is it compared with `best`.',
  },
  {
    question: 'What does the code return for a grid with no land, and why?',
    difficulty: 'Easy',
    answers: [
      '`-1`, because no search ever starts in the grid',
      '`1`, because `area` always counts the start cell',
      'An error, because it takes a cell from an empty queue',
      '`0`, because `best` starts at 0 and never changes',
    ],
    correct: 3,
    explanation:
      'The scan skips every water cell, so no search starts and `best` keeps its first value. That is just what the problem asks for.',
  },
  {
    question: '`area = 0` runs for each new island. What would the code return if it ran only once, before the scan?',
    difficulty: 'Medium',
    answers: [
      'The total number of land cells',
      'The size of the biggest island',
      'The size of the last island',
      'The total number of islands',
    ],
    correct: 0,
    explanation:
      '`area` would keep growing from island to island. Two islands of size 3 would give 3, then 6. `best` would end as the total, here 6 in place of 3.',
  },
  {
    question: 'You move the line that updates `best` into the `while` loop, just after `area` grows. What changes?',
    difficulty: 'Medium',
    answers: [
      'The answer is too big, because it adds up the islands',
      'The answer is too small, because the last cell is missed',
      'The answer is the same, with more calls to `max`',
      'The answer is always 1, because the loop resets `best`',
    ],
    correct: 2,
    explanation:
      '`area` only grows during one island. So the largest value that `max` sees is still the final one. The code only does more work, once per cell and not once per island.',
    solution: 'BFS with a seen grid',
  },
  {
    question: 'Why can the stack grow to O(m · n) cells?',
    difficulty: 'Medium',
    answers: [
      'The same cell can be pushed by all four neighbors',
      'The stack keeps every cell until the island is done',
      'The scan pushes all land cells before the search starts',
      'A pop removes one cell but can push up to three',
    ],
    correct: 3,
    explanation:
      'On a grid full of land, almost half of the pops push two new cells, so the stack grows by one each time. The extra cells wait there, and their number grows with the grid. A full 40 × 40 grid reaches 781 waiting cells. No cell is pushed twice, because the code sinks it when it pushes it.',
    solution: 'DFS, sink the land',
  },
  {
    question: 'You change the code to sink a neighbor when it is popped, not when it is pushed. What does `grid = [[1, 1], [1, 1]]` give?',
    difficulty: 'Hard',
    answers: ['`4`', '`5`', '`3`', '`8`'],
    correct: 1,
    explanation:
      'A cell can now be pushed twice before it is popped. The code pops (0, 0), then (0, 1), then (1, 1). Cell (1, 0) was pushed by (0, 0) and is still 1, so (1, 1) pushes it again. It is counted twice, which gives 5.',
    solution: 'DFS, sink the land',
  },
  {
    question: 'Follow-up: you may turn one 0 into 1. How do you find the largest possible island in O(m · n)?',
    difficulty: 'Hard',
    answers: [
      'Store an id and area for each island, then test each 0 by its neighbors',
      'Flip each 0 in turn, and run the whole search again on the new grid',
      'Find the two largest islands, and add 1 to the sum of their areas',
      'Find the largest island, and add 1 to its area if there is a 0 left',
    ],
    correct: 0,
    explanation:
      'For each 0, add 1 and the areas of the different islands around it. Ids make sure that one island is not added twice. Flipping each 0 and searching again is right too, but it takes O((m · n)²).',
  },
];
