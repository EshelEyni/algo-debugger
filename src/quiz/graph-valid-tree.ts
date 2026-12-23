import type { QuizQuestion } from '../types/quiz';

export const graphValidTree: QuizQuestion[] = [
  {
    question: 'Which two conditions make an undirected graph a tree?',
    difficulty: 'Easy',
    answers: [
      'It is connected and has n edges',
      'It is connected and has no cycle',
      'It has no cycle and at least one leaf',
      'It has no cycle and no lone node',
    ],
    correct: 1,
    explanation:
      'Both are needed. Two separate pairs of nodes have no cycle and no lone node, but they are not one tree. A triangle is connected, but it has a cycle.',
  },
  {
    question: 'What do you know about a graph with n nodes and more than n - 1 edges?',
    difficulty: 'Easy',
    answers: ['It must be disconnected', 'It is a tree if it is connected', 'It must have a repeated edge', 'It must have a cycle'],
    correct: 3,
    explanation:
      'A graph with no cycle has at most n - 1 edges. Each edge beyond that joins two nodes that are already connected. So the code can return `false` before it does any other work.',
    solution: 'Union-find',
  },
  {
    question: 'Why does the code skip a neighbor that is the parent of the node?',
    difficulty: 'Medium',
    answers: [
      'Each edge is stored twice, in the lists of both its ends',
      'The parent is not stored in the `parent` map yet',
      'The parent may have a different root than the node',
      'The parent must be visited again at the very end',
    ],
    correct: 0,
    explanation:
      'If the search goes from 0 to 1, then the list of 1 also has 0. That is the same edge, not a second path. Without the skip, a graph with just one edge would look like a cycle.',
    solution: 'BFS',
  },
  {
    question: 'You run it with `n = 4` and `edges = [[0, 1], [2, 3]]`. What happens?',
    difficulty: 'Medium',
    answers: [
      'It returns `false` in the loop, because it finds a cycle',
      'It returns `false` in the loop, because node 2 has no parent',
      'It returns `false` at the end, with 2 of 4 nodes reached',
      'It returns `true`, because it finds no cycle in the graph',
    ],
    correct: 2,
    explanation:
      'The search starts at node 0 and reaches only node 1. It finds no cycle, so the loop ends normally. Then the size of `parent` is 2, not 4, so the graph is not connected.',
    solution: 'BFS',
  },
  {
    question: 'Why can finding a root take O(V) steps in this code?',
    difficulty: 'Medium',
    answers: [
      'The code checks all the nodes to find each root',
      'Each node can have many parents to follow',
      'The code must first count the nodes in the group',
      'The parent links can form one long chain',
    ],
    correct: 3,
    explanation:
      'The code links one root under the other without looking at the tree sizes. So a tree can grow into a chain, and a walk from its end passes every node. Path compression and union by rank keep the trees flat.',
    solution: 'Union-find',
  },
  {
    question: 'The code never checks that the graph is connected. Why is that safe?',
    difficulty: 'Hard',
    answers: [
      'With n - 1 edges, each node must be the end of some edge',
      'With n - 1 edges and no cycle, all the nodes must be joined',
      'The walk to the root fails if a node is not connected',
      'The problem says that the graph is always connected',
    ],
    correct: 1,
    explanation:
      'Start with n separate nodes. Each edge that closes no cycle joins two groups into one, so the number of groups goes down by 1. After n - 1 such edges, n - (n - 1) = 1 group is left.',
    solution: 'Union-find',
  },
  {
    question:
      'You keep only the edge count check: the function returns `true` when there are n - 1 edges. Which input gives a wrong result?',
    difficulty: 'Hard',
    answers: [
      '`n = 4`, `edges = [[0, 1], [1, 2], [2, 0]]`',
      '`n = 4`, `edges = [[0, 1], [1, 2], [2, 3]]`',
      '`n = 3`, `edges = [[0, 1], [1, 2], [2, 0]]`',
      '`n = 4`, `edges = [[0, 1], [2, 3]]`',
    ],
    correct: 0,
    explanation:
      'It has 3 edges for 4 nodes, so the count is right. But nodes 0, 1 and 2 form a cycle, and node 3 is alone. The count finds the other two bad graphs, and the path of 4 nodes really is a tree.',
  },
];
