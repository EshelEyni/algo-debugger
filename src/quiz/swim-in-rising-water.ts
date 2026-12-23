import type { QuizQuestion } from '../types/quiz';

export const swimInRisingWater: QuizQuestion[] = [
  {
    question: 'A path is fixed. What decides the earliest time at which you can swim all of it?',
    difficulty: 'Easy',
    answers: [
      'The sum of the heights on the path',
      'The number of cells on the path',
      'The highest cell on the path',
      'The height of the last cell on the path',
    ],
    correct: 2,
    explanation:
      'Swimming takes no time, so length does not matter. You only wait until the water covers every cell of the path. The highest one is covered last.',
  },
  {
    question: 'Why does `lo` start at `grid[0][0]` and not at 0?',
    difficulty: 'Easy',
    answers: [
      'You must wait until the first cell is under water',
      'The first cell is always the lowest in the grid',
      'The answer is always larger than the first cell',
      'The search would never end if it started from 0',
    ],
    correct: 0,
    explanation:
      'Every path contains the first cell, so no time before `grid[0][0]` can work. The answer can be equal to it. For `[[3, 0], [1, 2]]` the answer is 3.',
    solution: 'Binary search on t',
  },
  {
    question: 'What makes binary search possible here?',
    difficulty: 'Medium',
    answers: [
      'The heights in each row are in sorted order',
      'The heights are all different from each other',
      'For each time t, there is exactly one path',
      'If some time t works, then each later time works too',
    ],
    correct: 3,
    explanation:
      'At a later time, more cells are under water and none are lost. So the times are first all "no" and then all "yes". Binary search finds the first "yes". The grid itself does not need to be sorted.',
    solution: 'Binary search on t',
  },
  {
    question: 'When the corner is reached at time t, why does the code set `hi = t` and not `hi = t - 1`?',
    difficulty: 'Medium',
    answers: [
      'The middle `t` is rounded down',
      'Time t itself may be the answer',
      'Time t - 1 was already tested',
      'The loop would never end with t - 1',
    ],
    correct: 1,
    explanation:
      'We know that t works, but maybe no smaller time does. With `hi = t - 1`, the code could throw the right answer away. When t does not work, it cannot be the answer, so there `lo = t + 1` is right.',
    solution: 'Binary search on t',
  },
  {
    question: 'Why is a neighbor pushed with `max(t, height)` and not only with its height?',
    difficulty: 'Medium',
    answers: [
      'A low cell does not undo the wait for a high one',
      'The heap needs a different value for each cell',
      'The search must always move to a higher cell',
      'The heights near the corner are always larger',
    ],
    correct: 0,
    explanation:
      'Suppose you crossed a cell of height 9 and then enter a cell of height 2. You still had to wait until time 9. The cost of a path can stay the same or grow, but it can never go down.',
    solution: 'Dijkstra',
  },
  {
    question: 'A cell goes into `seen` when it is pushed, not when it is popped. Why is that safe here?',
    difficulty: 'Hard',
    answers: [
      'Each cell of the grid can be reached by exactly one path',
      'The heap replaces the old cost when a cell is pushed again',
      'The first cell to push it has the lowest cost of its neighbors',
      'All the heights are different, so two costs are never equal',
    ],
    correct: 2,
    explanation:
      'Cells are popped in order of cost, so the first neighbor to pop has the smallest `t`. The new cost is `max(t, height)`, and the height is the same from every side. So a later neighbor can never offer less. With normal edge weights, this would not be safe.',
    solution: 'Dijkstra',
  },
  {
    question: 'Follow-up: you use union-find and flood the cells one by one, from lowest to highest. When do you stop?',
    difficulty: 'Hard',
    answers: [
      'When the end cell itself is under water',
      'When the start and the end have the same root',
      'When all the cells have the same root',
      'When the start has a flooded neighbor',
    ],
    correct: 1,
    explanation:
      'Each new cell joins its flooded neighbors. At the moment when the start and the end are in one group, a path under water exists. The height of the last added cell is the answer. A flooded end cell is not enough, because the way to it may still be closed.',
  },
];
