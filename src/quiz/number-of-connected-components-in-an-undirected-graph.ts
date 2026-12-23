import type { QuizQuestion } from '../types/quiz';

export const numberOfConnectedComponentsInAnUndirectedGraph: QuizQuestion[] = [
  {
    question: 'Why does `components` start at n?',
    difficulty: 'Easy',
    answers: [
      'With no edges, each node is its own component',
      'The graph can have at most n edges in total',
      'The loop over the edges runs exactly n times',
      'Each node starts with the same shared root',
    ],
    correct: 0,
    explanation:
      'The solution begins before any edge is added. At that point, all n nodes are separate. Then each useful edge joins two components and lowers the count by 1.',
    solution: 'Union-find',
  },
  {
    question: 'What is the answer for `n = 6` and `edges = [[0, 1], [2, 3], [3, 4]]`?',
    difficulty: 'Easy',
    answers: ['`2`', '`4`', '`3`', '`1`'],
    correct: 2,
    explanation:
      'The components are {0, 1}, {2, 3, 4} and {5}. Node 5 is in no edge, but it still counts as a component. Forgetting it gives 2.',
  },
  {
    question: 'You store each edge `[a, b]` only in the list of `a`, not in the list of `b`. What happens?',
    difficulty: 'Medium',
    answers: [
      'Some components are not counted at all',
      'Some components are counted more than once',
      'The search never ends when there is a cycle',
      'Nothing: each edge is still stored once',
    ],
    correct: 1,
    explanation:
      'Take `n = 2` and `edges = [[1, 0]]`. The search from 0 finds no neighbors, so it ends. Then node 1 is not seen and starts a second component. The result is 2, not 1.',
    solution: 'BFS from each node',
  },
  {
    question: 'Suppose the code lowers `components` for every edge, without comparing the roots. When is the result wrong?',
    difficulty: 'Medium',
    answers: [
      'When the graph has a lone node',
      'When there are two or more components',
      'When an edge lists the larger node first',
      'When the graph has a cycle',
    ],
    correct: 3,
    explanation:
      'The last edge of a cycle joins two nodes that are already connected. The number of components does not change, so the count must not go down. With no cycles, every edge joins two components, and the count is right.',
    solution: 'Union-find',
  },
  {
    question: 'Union-find needs O(V) space, but the BFS solution needs O(V + E). What takes the extra space?',
    difficulty: 'Medium',
    answers: ['The array of seen nodes', 'The queue of nodes to visit', 'The lists of neighbors of each node', 'The counter of components'],
    correct: 2,
    explanation:
      'BFS needs a fast way to get the neighbors of a node, so it stores every edge twice. Union-find reads each edge once from the input and keeps only one parent per node.',
  },
  {
    question:
      'By mistake, you write `parent[a] = b` and not `parent[rootA] = rootB`. What do `n = 3` and `edges = [[0, 1], [0, 2], [1, 2]]` give?',
    difficulty: 'Hard',
    answers: ['`0`', '`1`', '`2`', '`3`'],
    correct: 0,
    explanation:
      'After `[0, 1]`, node 0 points to 1. After `[0, 2]`, node 0 points to 2, and its link to 1 is lost. So 1 and 2 look separate, and the third edge lowers the count again, from 1 to 0. You must link the roots, so that the whole group moves.',
    solution: 'Union-find',
  },
  {
    question:
      'Follow-up: edges are removed one at a time, and you know the full list of removals. How do you get the count after each one fast?',
    difficulty: 'Hard',
    answers: [
      'Reset the parent of both ends of the edge each time one is removed',
      'Add 1 to the count each time, because each removal splits a component',
      'Run union-find once, then add the number of removed edges to the count',
      'Go through the removals backwards, and add edges with union-find',
    ],
    correct: 3,
    explanation:
      'Union-find can join groups, but it cannot split them. Backwards, each removal becomes an added edge. Adding 1 each time is wrong, because removing an edge of a cycle splits nothing.',
  },
];
