import type { QuizQuestion } from '../types/quiz';

export const maximumDepthOfBinaryTree: QuizQuestion[] = [
  {
    question: 'What does one round of the outer loop handle in the level-by-level solution?',
    difficulty: 'Easy',
    answers: ['One node and its children', 'One path down to a leaf', 'All leaves of the tree', 'All nodes of one level'],
    correct: 3,
    explanation:
      'The round takes every node that is in the queue at its start. Those are the nodes of one level. So the number of rounds is the depth.',
    solution: 'Level by level',
  },
  {
    question: 'Each item on the stack is a pair: a node and a number. What is the number?',
    difficulty: 'Easy',
    answers: [
      'How many edges are on the path from the root to it',
      'How many levels there are under the node',
      'The biggest depth found before this node was added',
      'How many nodes are on the path from the root to it',
    ],
    correct: 3,
    explanation:
      "The root starts with 1, and each child gets its parent's number plus 1. So the root itself is counted. If it counted edges, the root would start with 0.",
    solution: 'Stack with depths',
  },
  {
    question: 'Both solutions return 0 at once when the root is null. What would happen without that check?',
    difficulty: 'Medium',
    answers: [
      'The code would return 1 instead of 0',
      'The code would fail when it reads a child of null',
      'The code would return 0 anyway',
      'The code would loop forever',
    ],
    correct: 1,
    explanation:
      'The queue or stack would start with one item that holds null, so it is not empty. The loop would run, take out null, and try to read its `left` child. That is an error.',
  },
  {
    question: 'Why does the code save the size of the queue before the inner loop?',
    difficulty: 'Medium',
    answers: [
      'The size is added to the depth at the end of the round',
      'The queue may be empty when the inner loop starts',
      'The inner loop adds the next level to the same queue',
      'Reading the size of the queue costs O(n) each time',
    ],
    correct: 2,
    explanation:
      'While the round takes out one level, it puts in the children. The saved size tells the loop how many nodes belong to the current level. Without it, two levels would mix.',
    solution: 'Level by level',
  },
  {
    question: 'Why does the stack solution keep `best`, and not just return the depth of the last node it pops?',
    difficulty: 'Medium',
    answers: [
      'The last node popped may not be the deepest',
      'The last node popped is always the root',
      'The depths in the pairs change during the walk',
      'A node can be popped more than once',
    ],
    correct: 0,
    explanation:
      'The right child is popped first, so the walk ends on the left side of the tree. If the deepest node is on the right, the last node popped has a smaller depth.',
    solution: 'Stack with depths',
  },
  {
    question: 'Follow-up: you want the minimum depth, the number of nodes on the path to the nearest leaf. Why is level by level a good fit?',
    difficulty: 'Hard',
    answers: [
      'It visits the leaves before the inner nodes',
      'It never needs to check for a leaf',
      'It can stop at the first leaf it finds',
      'It uses less memory on every tree',
    ],
    correct: 2,
    explanation:
      'Levels come in order from the top, so no later leaf can be nearer. Depth first may have to look at more of the tree, because a nearer leaf can be on a branch that it has not visited yet.',
    solution: 'Level by level',
  },
  {
    question: 'Every node has only a left child, and there are n nodes. How many items can the queue and the stack hold at most?',
    difficulty: 'Hard',
    answers: [
      '1 in the queue, 1 in the stack',
      '1 in the queue, n in the stack',
      'n in the queue, 1 in the stack',
      'n in the queue, n in the stack',
    ],
    correct: 0,
    explanation:
      'Each step takes out one node and adds its only child. So there is never more than one item. O(h) is only an upper limit for the stack: items stay behind only when a node has two children.',
  },
];
