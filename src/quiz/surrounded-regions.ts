import type { QuizQuestion } from '../types/quiz';

export const surroundedRegions: QuizQuestion[] = [
  {
    question: 'What does a `"T"` on the board mean?',
    difficulty: 'Easy',
    answers: [
      'An `"O"` that is connected to the edge',
      'An `"O"` that is surrounded by `"X"`',
      'An `"X"` that was an `"O"` before',
      'An `"O"` that no search has reached',
    ],
    correct: 0,
    explanation:
      'The search starts from each `"O"` on the edge and marks all it reaches. These cells must survive, so the last scan turns them back into `"O"`.',
    solution: 'Mark from the border',
  },
  {
    question: 'A board has 2 rows and 50 columns. At most how many cells can be captured?',
    difficulty: 'Easy',
    answers: ['`48`', '`50`', '`0`', '`96`'],
    correct: 2,
    explanation:
      'With 2 rows, every cell is in the top or bottom row. So every cell is on the edge, and no region can be surrounded. You need at least 3 rows and 3 columns to capture anything.',
  },
  {
    question: 'Why does the code not turn cells into `"X"` while it explores the region?',
    difficulty: 'Medium',
    answers: [
      'It would then visit the same cell twice',
      'It may still find an edge cell later in the region',
      'It needs the letters to count the region',
      'It would also change cells of other regions',
    ],
    correct: 1,
    explanation:
      'You know that a region is surrounded only after you have seen all of it. If the last cell is on the edge, the whole region must stay. So the code collects the cells first and decides at the end.',
    solution: 'Check each region',
  },
  {
    question:
      'You split the last scan into two scans. The first turns `"T"` into `"O"`, and the second turns `"O"` into `"X"`. What is the result?',
    difficulty: 'Medium',
    answers: [
      'The result is the same as before',
      'Only the regions at the edge are captured',
      'Some `"T"` cells are left on the board',
      'Every `"O"` on the board is captured',
    ],
    correct: 3,
    explanation:
      'After the first scan, safe cells and surrounded cells are both `"O"`. The second scan cannot tell them apart, so it captures them all. One scan with `if` and `else if` handles each cell once. Two scans in the other order would also work.',
    solution: 'Mark from the border',
  },
  {
    question: 'Why does this solution not need a `seen` grid?',
    difficulty: 'Medium',
    answers: [
      'It looks only at the cells on the edge',
      'It can visit each cell as often as it likes',
      'It writes its marks on the board itself',
      'It takes each region from the stack only once',
    ],
    correct: 2,
    explanation:
      'A visited cell changes from `"O"` to `"T"`. The search enters only `"O"` cells, so it never comes back. The board can hold the marks because the last scan cleans them up.',
    solution: 'Mark from the border',
  },
  {
    question: 'To save time, you leave the search loop as soon as `touchesEdge` (`touches_edge`) becomes true. What can go wrong?',
    difficulty: 'Hard',
    answers: [
      'The rest of the region can be captured by mistake',
      'The edge cell that was found can be captured by mistake',
      'The same region can be explored again without end',
      'Nothing: one edge cell is enough to save the region',
    ],
    correct: 0,
    explanation:
      'The cells that were not reached are not marked in `seen`. Later, the scan starts a new region from them. That part may not touch the edge itself, so the code turns it into `"X"`.',
    solution: 'Check each region',
  },
  {
    question: 'Follow-up: you want to solve this with union-find. How do you find out fast if a region is safe?',
    difficulty: 'Hard',
    answers: [
      'Join each `"O"` in the middle to one extra node',
      'Make the largest region the root of all the others',
      'Compare the size of each region with the edge length',
      'Join each `"O"` on the edge to one extra node',
    ],
    correct: 3,
    explanation:
      'Every safe region then has the same root as the extra node. At the end, an `"O"` with another root is surrounded. Without the extra node, you would have to check each region for edge cells.',
  },
];
