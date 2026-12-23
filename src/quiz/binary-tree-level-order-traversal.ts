import type { QuizQuestion } from '../types/quiz';

export const binaryTreeLevelOrderTraversal: QuizQuestion[] = [
  {
    question: 'What is in the queue at the start of each round of the outer loop?',
    difficulty: 'Easy',
    answers: [
      'All the nodes of one level',
      'All the nodes not visited yet',
      'One node and its two children',
      'All the nodes visited so far',
    ],
    correct: 0,
    explanation:
      'The round before took out one level and put in all of its children. Those children are exactly the next level. Deeper nodes are not in the queue yet.',
    solution: 'Queue, one level at a time',
  },
  {
    question: 'What do both solutions return for an empty tree?',
    difficulty: 'Easy',
    answers: ['`[[]]`', '`null`', '`[]`', '`[null]`'],
    correct: 2,
    explanation:
      'With no root, the queue or stack starts empty, so the loop never runs. The result has no rows at all. `[[]]` would mean one level with no nodes.',
  },
  {
    question: 'Suppose you remove the inner loop, so each round of the outer loop handles one node and saves one row. What is the result?',
    difficulty: 'Medium',
    answers: [
      'All the values are in one row',
      'The rows are right, but in reverse',
      'The rows are right, but it is slower',
      'Every value is in a row of its own',
    ],
    correct: 3,
    explanation:
      'The inner loop groups the nodes of a level. Without it, each round makes a new row, adds one value, and saves the row. For `[1, 2, 3]`, you get `[[1], [2], [3]]`.',
    solution: 'Queue, one level at a time',
  },
  {
    question: 'Why does the stack solution push the right child before the left child?',
    difficulty: 'Medium',
    answers: [
      'So the right subtree is finished before the left one starts',
      'So the stack stays as small as the height of the tree',
      "So the children are popped before the parent's siblings",
      'So the left child is popped first and each row runs left to right',
    ],
    correct: 3,
    explanation:
      'A stack gives back the last item first. The left child is pushed last, so it comes out first. With the other order, every row would run from right to left. The stack never holds more than h nodes, whichever child you push first.',
    solution: 'Stack with depths',
  },
  {
    question: 'In the stack solution, what does it mean when `depth` equals the number of rows in `res`?',
    difficulty: 'Medium',
    answers: [
      'This node is the first one reached at its depth',
      'This node is the last one at its depth',
      'All the rows above this node are complete',
      'This node has no children of its own',
    ],
    correct: 0,
    explanation:
      'Rows are numbered from 0. If there are 2 rows, they are for depths 0 and 1. A node at depth 2 needs a new row. The rows above may still get more values later.',
    solution: 'Stack with depths',
  },
  {
    question: 'The tree is `[1, 2, 3, 4, 5, 6, 7]`. In the stack solution, which value is added right before 3?',
    difficulty: 'Hard',
    answers: ['`2`', '`1`', '`5`', '`4`'],
    correct: 2,
    explanation:
      'The stack finishes the whole left subtree first, so the order is 1, 2, 4, 5, 3, 6, 7. The 3 still goes to row 1, because its depth is stored with it.',
    solution: 'Stack with depths',
  },
  {
    question: 'Follow-up: every second row must run from right to left. What is a correct change to the queue solution?',
    difficulty: 'Hard',
    answers: [
      'Add the right child first on every second level',
      'Reverse every second row before you save it',
      'Use a stack instead of a queue for the whole walk',
      'Save every second row in front of the row before it',
    ],
    correct: 1,
    explanation:
      'The queue still walks each level from left to right, and only the saved row changes. A new order for the children also changes the order of all deeper levels. For `[1, 2, 3, 4, 5, 6, 7]`, the last row would come out as 6, 7, 4, 5.',
    solution: 'Queue, one level at a time',
  },
];
