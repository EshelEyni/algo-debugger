import type { QuizQuestion } from '../types/quiz';

export const wallsAndGates: QuizQuestion[] = [
  {
    question: 'What is in the queue just before the `while` loop starts?',
    difficulty: 'Easy',
    answers: ['All the land cells', 'Only the first treasure', 'The land next to a treasure', 'All the treasure cells'],
    correct: 3,
    explanation:
      'The first scan adds every cell with the value 0. So the search starts from all the treasures at once, and all of them have distance 0.',
    solution: 'BFS from all treasures',
  },
  {
    question: 'Some land cannot reach a treasure. How does it keep the value INF?',
    difficulty: 'Easy',
    answers: [
      'A last scan changes it back to INF',
      'No search ever writes a distance to that cell',
      'The code writes INF when the queue is empty',
      'Its distance keeps growing until it is INF',
    ],
    correct: 1,
    explanation:
      'The cell starts as INF. The code writes a distance only when a path to a treasure exists. With no path, nothing happens, and INF is already the right result.',
  },
  {
    question: 'This solution has no `seen` set. Why does no cell enter the queue twice?',
    difficulty: 'Medium',
    answers: [
      'A queue drops a cell that it already holds',
      'Each land cell has only one neighbor closer to a treasure',
      'Once a cell has a distance, it is no longer INF',
      'The water cells stop the search from turning back',
    ],
    correct: 2,
    explanation:
      'Only a cell that is still INF can join the queue. It gets its distance just before it joins. So the grid itself records which cells were visited.',
    solution: 'BFS from all treasures',
  },
  {
    question: 'The code writes each distance once and never compares it with another one. Why is it the smallest?',
    difficulty: 'Medium',
    answers: [
      'Cells leave the queue in order of distance',
      'The first scan sorts the treasures by position',
      'Each land cell can be reached by only one path',
      'The nearest treasure is always added to the queue first',
    ],
    correct: 0,
    explanation:
      'All cells at distance 1 leave the queue before any cell at distance 2, and so on. So the first cell to reach a land cell is as close to a treasure as possible. Any later path is equal or longer.',
    solution: 'BFS from all treasures',
  },
  {
    question: 'Both solutions use BFS. Why is the one that starts from each land cell so much slower?',
    difficulty: 'Medium',
    answers: [
      'It must also search from the water cells',
      'Land cells near each other repeat almost the same search',
      'It searches the grid once for each treasure',
      'Its `seen` set needs O(m · n) for each lookup',
    ],
    correct: 1,
    explanation:
      'Two neighboring land cells explore nearly the same area, and nothing is shared between them. With up to m · n searches of up to m · n cells, the time is O((m · n)²). Starting from the treasures does all the work in one search.',
  },
  {
    question: 'You take cells from the end of the queue, so it works like a stack. What can go wrong?',
    difficulty: 'Hard',
    answers: [
      'Some land cells that can reach a treasure stay INF',
      'The loop never ends when the land forms a ring',
      'Nothing: the cells are only filled in a new order',
      'Some land cells get a distance that is too big',
    ],
    correct: 3,
    explanation:
      'The search now follows one long path first. On a 3 × 3 grid with a treasure in the top-left corner and land elsewhere, the middle cell of the bottom row gets 5, but its distance is 3. Every cell is still filled once, so the wrong value stays.',
    solution: 'BFS from all treasures',
  },
  {
    question: 'Land cells filled earlier now hold values like 1 or 2. Why does this not break the later searches?',
    difficulty: 'Hard',
    answers: [
      'A search skips each cell that has a distance',
      'Each search sets the cells back to INF at the end',
      'A search only cares if a cell is 0 or -1',
      'Filled cells are always farther away than a treasure',
    ],
    correct: 2,
    explanation:
      'The search stops at 0 and does not enter -1. Any other value is just land to walk through. A filled land cell holds at least 1, so it never looks like a treasure.',
    solution: 'BFS from each land cell',
  },
];
