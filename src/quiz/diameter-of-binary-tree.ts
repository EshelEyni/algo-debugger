import type { QuizQuestion } from '../types/quiz';

export const diameterOfBinaryTree: QuizQuestion[] = [
  {
    question: 'What do the solutions return for a tree with only one node?',
    difficulty: 'Easy',
    answers: ['`1`', '`-1`', '`2`', '`0`'],
    correct: 3,
    explanation: 'The diameter counts edges, and a single node has none. In the code, both heights are 0, so `left + right` is 0.',
  },
  {
    question: 'Why is it not enough to compute `left + right` only at the root?',
    difficulty: 'Easy',
    answers: [
      "The root's height is not known at the start",
      'The longest path may lie inside one subtree',
      'The root may have more than two children',
      'The longest path always ends at the root',
    ],
    correct: 1,
    explanation:
      'Take a root with one child, where that child has two long branches. The longest path goes from one branch to the other and never touches the root. So the code must check every node.',
  },
  {
    question: 'The tree is one long chain. Why does the first solution take O(n²) time on it?',
    difficulty: 'Medium',
    answers: [
      'The helper walks the same lower nodes again for each node above',
      'The stack visits each node once for every node above it',
      'The code compares the distance between every pair of nodes',
      'The stack holds up to n nodes, and it is searched in each step',
    ],
    correct: 0,
    explanation:
      'At the top, `height` walks about n nodes. One node lower, it walks about n - 1, and so on. The sum is about n²/2. The stack itself visits each node only once.',
    solution: 'Height at every node',
  },
  {
    question: '`height` counts nodes, but the diameter counts edges. Why is `left + right` still right, with no `+ 1` or `- 1`?',
    difficulty: 'Medium',
    answers: [
      'The extra node on the left cancels the extra edge on the right',
      'A side with height `h` takes exactly `h` edges, counted from the node',
      'The code subtracts the extra node when it returns `best`',
      'The number of nodes on a path equals its number of edges',
    ],
    correct: 1,
    explanation:
      'Say the left height is 2. From the node you take one edge to the child and one more to the grandchild: 2 edges. The same holds on the right. A path always has one more node than it has edges.',
  },
  {
    question: "The path through a node is `left + right`. Why does the node's own height use only the bigger of the two?",
    difficulty: 'Medium',
    answers: [
      'The smaller side was already added to `best`',
      'The parent adds the smaller side to its own height later',
      'The bigger side always contains the longest path',
      'A path that goes up to the parent can use only one side',
    ],
    correct: 3,
    explanation: 'A path cannot visit a node twice. So a path from the parent comes down into one child side only. The longer side gives the height.',
    solution: 'One post-order pass',
  },
  {
    question: 'On the first visit, the code pushes the done pair first and the children after it. What if it pushed the done pair last?',
    difficulty: 'Hard',
    answers: [
      'The result would be the same, in a different order',
      'The loop would never end, because nodes are pushed again',
      'Every node would get height 1, and the result would be 0',
      'The result would be the height of the tree',
    ],
    correct: 2,
    explanation:
      'The done pair would be on top and would come out at once, before the children. No child would have a height yet, so both sides would count as 0. Then `best` stays 0 at every node.',
    solution: 'One post-order pass',
  },
  {
    question: 'Follow-up: how can you keep O(n) time but lower the extra space from O(n) to O(h)?',
    difficulty: 'Hard',
    answers: [
      'Visit the tree level by level and store the depth of each node',
      'Store heights only for the leaves and compute the others again',
      'Call the `height` helper at every node and store nothing',
      'Use a recursive function that returns the height and updates `best`',
    ],
    correct: 3,
    explanation:
      'Each call gets the two heights from its children and forgets them when it returns. Only the calls on the current path are alive, so the space is O(h). Computing heights again at every node would cost O(n²) time in the worst case.',
    solution: 'One post-order pass',
  },
];
