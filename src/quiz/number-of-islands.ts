import type { QuizQuestion } from '../types/quiz';

export const numberOfIslands: QuizQuestion[] = [
  {
    question: 'When does the code add 1 to `islands`?',
    difficulty: 'Easy',
    answers: [
      'Each time a cell leaves the stack or the queue',
      'Each time the scan meets a land cell, seen or not',
      'When the scan meets land that no search has reached',
      'When a search reaches the edge of the whole grid',
    ],
    correct: 2,
    explanation:
      'One search covers a whole island. So the first land cell that no search has reached must belong to a new island. The other cells of that island are then marked and never counted.',
  },
  {
    question: 'What is the `seen` grid for?',
    difficulty: 'Easy',
    answers: [
      'It stops the code from exploring the same land again',
      'It stores which island each land cell belongs to',
      'It stores the distance from the start of the island',
      'It marks the water cells so that the scan can skip them',
    ],
    correct: 0,
    explanation:
      'Neighbors point back at each other. Without `seen`, two land cells side by side would push each other forever, and the scan would count the same island again.',
    solution: 'DFS with a seen grid',
  },
  {
    question: 'There is a search inside two nested loops. Why is the total time still O(m · n)?',
    difficulty: 'Medium',
    answers: [
      'Each search looks at only four neighbors, then stops',
      'A grid can hold at most min(m, n) islands',
      'The search runs only when the scan meets water',
      'All the searches together visit each cell at most once',
    ],
    correct: 3,
    explanation:
      'A land cell enters the stack or queue only once, because it is marked at once. Each visit checks four neighbors, which is a constant. So the scan and all the searches together cost O(m · n), not O(m · n) per cell.',
  },
  {
    question: 'You replace the stack with a queue in the DFS solution. What changes?',
    difficulty: 'Medium',
    answers: [
      'The count, because BFS finds shorter paths',
      'Only the order in which cells are visited',
      'The time, because a queue visits more cells',
      'The need for `seen`, because a queue has no repeats',
    ],
    correct: 1,
    explanation:
      'We only need to reach every cell of the island. Any order does that. DFS goes deep first and BFS goes ring by ring, but both visit the same set of cells.',
  },
  {
    question: 'What is the main drawback of sinking the land?',
    difficulty: 'Medium',
    answers: [
      'It changes the grid that the caller passed in',
      'It makes the time grow to O((m · n)²)',
      'It counts an island twice if it has a hole',
      'It fails when land touches the edge of the grid',
    ],
    correct: 0,
    explanation:
      'After the call, every `"1"` is `"0"`. If the caller still needs the map, it is lost. The gain is that you need no `seen` grid.',
    solution: 'BFS, sink the land',
  },
  {
    question: 'You delete the line that sinks the start cell, just after `islands` grows. What happens?',
    difficulty: 'Hard',
    answers: [
      'The count is too high, because each start cell is counted again',
      'The search never ends, because the start cell is always land',
      'The count stays right, but some start cells enter the queue twice',
      'The count is too low, because one-cell islands are not found',
    ],
    correct: 2,
    explanation:
      'If the start has a land neighbor, that neighbor sees the start as `"1"`, sinks it and adds it to the queue again. If it has no neighbor, it stays `"1"`, but the scan has already passed it. So each island still counts once.',
    solution: 'BFS, sink the land',
  },
  {
    question:
      'Follow-up: the grid starts as water. Cells turn into land one at a time, and you must return the count after each one. What fits best?',
    difficulty: 'Hard',
    answers: [
      'A new DFS over the full grid after each added cell',
      'Union-find that joins each new cell to its land neighbors',
      'A min-heap that keeps the islands ordered by size',
      'Prefix sums of the land cells in each row and column',
    ],
    correct: 1,
    explanation:
      'A new cell adds one island. Then each join with a different neighbor group removes one. That is almost O(1) per cell. A full DFS each time gives the right count too, but it costs O(m · n) per added cell.',
  },
];
