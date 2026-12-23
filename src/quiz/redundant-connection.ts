import type { QuizQuestion } from '../types/quiz';

export const redundantConnection: QuizQuestion[] = [
  {
    question: 'The graph has n nodes. How many edges does it have?',
    difficulty: 'Easy',
    answers: ['`n - 1`', '`n + 1`', '`2n`', '`n`'],
    correct: 3,
    explanation:
      'A tree with n nodes has n - 1 edges, and one extra edge was added. The union-find code uses this: it takes the number of nodes from the length of `edges`.',
  },
  {
    question: 'Both ends of an edge have the same root. What does this mean?',
    difficulty: 'Easy',
    answers: [
      'This same edge was already added',
      'A path between them already exists',
      'One of them is the parent of the other',
      'Both of them have the same neighbors',
    ],
    correct: 1,
    explanation:
      'Nodes with the same root are in the same group, so earlier edges already connect them. The new edge gives a second path, which closes the cycle. The path may be long, so the two nodes need not be direct neighbors.',
    solution: 'Union-find',
  },
  {
    question: 'Several edges could be removed, and you must return the last one in `edges`. How does the code get this right?',
    difficulty: 'Medium',
    answers: [
      'The loop reads the edges from the end to the start',
      'It saves each possible edge and returns the last one',
      'Only the last edge of the cycle finds its ends connected',
      'It sorts the edges of the cycle by their position',
    ],
    correct: 2,
    explanation:
      'The edges are added in order. While one edge of the cycle is missing, the cycle is still open. The edge that closes it must be the last edge of the cycle in the list, and the code returns it at once.',
  },
  {
    question: 'Why does `parent` have one more entry than there are edges?',
    difficulty: 'Medium',
    answers: [
      'The nodes are numbered from 1, so index 0 is not used',
      'The extra entry holds the root of the whole graph',
      'The extra entry holds the edge that must be removed',
      'A connected graph has one more node than it has edges',
    ],
    correct: 0,
    explanation:
      'Here the number of edges equals the number of nodes, n. The labels go from 1 to n, so index n must exist. That needs n + 1 entries. "One more node than edges" is true for a tree, but this graph has an extra edge.',
    solution: 'Union-find',
  },
  {
    question: 'You move the lines that add `[a, b]` to the lists so that they run before the search. What does the function return?',
    difficulty: 'Medium',
    answers: [
      'Always the last edge of the input',
      'Always the first edge of the input',
      'The first edge that is on the cycle',
      'An empty list, as no search succeeds',
    ],
    correct: 1,
    explanation:
      'Once `[a, b]` is in the lists, the search from `a` always reaches `b` over that same edge. So even the first edge looks like it closes a cycle. The search must see only the earlier edges.',
    solution: 'Search before adding',
  },
  {
    question: 'The code has processed `[1, 2]`, `[1, 3]` and `[1, 4]`. How many parent links are there from node 1 to its root?',
    difficulty: 'Hard',
    answers: ['`1`', '`2`', '`0`', '`3`'],
    correct: 3,
    explanation:
      'The code always puts the root of `a` under the root of `b`. So 1 goes under 2, then 2 goes under 3, then 3 goes under 4. The chain is 1 → 2 → 3 → 4. This is why a search for the root can cost O(V) without path compression.',
    solution: 'Union-find',
  },
  {
    question:
      'Follow-up: now the edges are directed, and the graph was a rooted tree before the extra edge. Which new case must you handle?',
    difficulty: 'Hard',
    answers: ['A node with no children', 'A node with two children', 'A node with two parents', 'A node that the root cannot reach'],
    correct: 2,
    explanation:
      'In a rooted tree, each node except the root has exactly one parent. The extra edge can give some node a second parent, with or without a directed cycle. Then one of its two incoming edges must go. Simple union-find does not look at direction, so it can choose the wrong edge.',
  },
];
