import type { QuizQuestion } from '../types/quiz';

export const pacificAtlanticWaterFlow: QuizQuestion[] = [
  {
    question: 'Which cells can always reach both oceans, whatever the heights are?',
    difficulty: 'Easy',
    answers: [
      'The top-left and bottom-right corners',
      'The top-right and bottom-left corners',
      'All the cells on the edge of the grid',
      'The cells with the greatest height',
    ],
    correct: 1,
    explanation:
      'The top-right corner touches the top edge (Pacific) and the right edge (Atlantic). The bottom-left corner touches the left and bottom edges. The top-left corner touches only the Pacific. A very high cell in the middle can still be closed in by pits.',
  },
  {
    question: 'Why does the search move to neighbors that are equal or higher?',
    difficulty: 'Easy',
    answers: [
      'Higher cells are closer to the ocean',
      'Water flows upward near the ocean',
      'Lower cells are already marked',
      'It follows the water backwards, from the ocean',
    ],
    correct: 3,
    explanation:
      'Water flows from a cell to an equal or lower one. The search starts at the ocean and goes the other way, so each step must be equal or higher. Then water can flow back down the same path.',
    solution: 'Climb up from each ocean',
  },
  {
    question: 'Why is climbing from the oceans faster than flowing down from each cell?',
    difficulty: 'Medium',
    answers: [
      'It needs only two searches in total',
      'It never has to look at the low cells',
      'It stops as soon as it finds one path',
      'It visits the cells in sorted order',
    ],
    correct: 0,
    explanation:
      'One search per ocean marks each cell at most once, so the total is O(m · n). The other solution runs up to m · n searches. Each can cover the whole grid, which gives O((m · n)²).',
  },
  {
    question: 'Why does the code keep two grids, `pac` and `atl`, and not one shared grid of true or false?',
    difficulty: 'Medium',
    answers: [
      'The two searches run at the same moment',
      'One grid would need O((m · n)²) memory',
      'It must know which ocean reached each cell',
      'The two oceans touch different numbers of cells',
    ],
    correct: 2,
    explanation:
      'A cell is in the answer only if both oceans reach it. A single `true` would not say which ocean set it. It would also stop the second search at cells that the first one marked.',
    solution: 'Climb up from each ocean',
  },
  {
    question: 'How many cells are in the result for `heights = [[3, 3, 3], [3, 1, 3], [3, 3, 3]]`?',
    difficulty: 'Medium',
    answers: ['`9`', '`4`', '`2`', '`8`'],
    correct: 3,
    explanation:
      'Water can flow between cells of equal height, so it can go all the way around the ring of 3s. All 8 ring cells reach both oceans. The middle cell is lower than all its neighbors, so its water is stuck.',
  },
  {
    question: 'What can go wrong if this solution has no `seen` set?',
    difficulty: 'Hard',
    answers: [
      'A cell can be added to the result more than one time',
      'Two cells of equal height can push each other forever',
      'Water can flow up to a cell that is higher than its start',
      'The search can miss an ocean that only one path reaches',
    ],
    correct: 1,
    explanation:
      'Water flows both ways between equal cells. In a flat pit that reaches no ocean, the two cells would keep pushing each other, and the loop would never end. The height check alone only stops moves to a higher cell.',
    solution: 'Flow down from each cell',
  },
  {
    question: 'The two searches may reach a cell by different paths. Why is the cell still a valid answer?',
    difficulty: 'Hard',
    answers: [
      'Water can take a different path to each ocean',
      'The two paths always join before the ocean',
      'The second search checks the path of the first',
      'Both paths always have the same length',
    ],
    correct: 0,
    explanation:
      'The question asks only if water can reach each ocean. It does not ask for one path that touches both. So one path down to the Pacific and another one to the Atlantic are enough.',
    solution: 'Climb up from each ocean',
  },
];
