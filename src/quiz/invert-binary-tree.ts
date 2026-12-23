import type { QuizQuestion } from '../types/quiz';

export const invertBinaryTree: QuizQuestion[] = [
  {
    question: 'The tree is `[1, 2, 3, 4, null, null, 5]`, in level order. What is the inverted tree?',
    difficulty: 'Easy',
    answers: [
      '`[1, 3, 2, 4, null, null, 5]`',
      '`[1, 3, 2, null, 5, 4, null]`',
      '`[1, 2, 3, null, 4, 5, null]`',
      '`[1, 3, 2, 5, null, null, 4]`',
    ],
    correct: 3,
    explanation:
      'Node 3 moves to the left of the root, and node 2 to the right. Their own children swap sides too: 5 becomes the left child of 3, and 4 becomes the right child of 2.',
  },
  {
    question: 'What does the queue hold in the breadth-first solution?',
    difficulty: 'Easy',
    answers: [
      'Nodes whose children are already swapped',
      'All nodes of the tree, from the start',
      'Nodes whose children are not swapped yet',
      'Only the nodes that have no children',
    ],
    correct: 2,
    explanation: 'A node waits in the queue until it is its turn. Then it leaves the queue and its two children are swapped.',
    solution: 'Breadth first',
  },
  {
    question: 'The JavaScript code saves `node.left` in a variable before the swap. What happens without that variable?',
    difficulty: 'Medium',
    answers: [
      'Both sides hold the old right child',
      'Both sides hold the old left child',
      'The two children are swapped twice',
      'Both sides become null',
    ],
    correct: 0,
    explanation:
      '`node.left = node.right` overwrites the left child. Then `node.right = node.left` reads the new value, which is the right child again. The old left subtree is lost.',
  },
  {
    question: 'You can replace the queue with a stack, and the result is the same. Why?',
    difficulty: 'Medium',
    answers: [
      'A stack and a queue take out the nodes in the same order here',
      'Each swap is about one node only, so the order does not matter',
      'A swap at a node also swaps all the nodes under it',
      'Both of them handle the leaves before their parents',
    ],
    correct: 1,
    explanation: 'Every node must be swapped exactly once. No swap needs the result of another swap. So any order that reaches all the nodes works.',
  },
  {
    question: 'In a perfect tree, every level is full. About how many nodes can wait in the queue and in the stack?',
    difficulty: 'Medium',
    answers: [
      'About n/2 in the queue, about log n in the stack',
      'About log n in the queue, about n/2 in the stack',
      'About n/2 in the queue, about n/2 in the stack',
      'About log n in the queue, about log n in the stack',
    ],
    correct: 0,
    explanation:
      'The queue holds a whole level at some point, and the last level has about n/2 nodes. The stack holds about one waiting sibling per level, and a perfect tree has about log n levels.',
  },
  {
    question: 'A recursive version inverts `node.left`, then swaps the two children, and then inverts `node.right`. What goes wrong?',
    difficulty: 'Hard',
    answers: [
      'The old right subtree is inverted twice, the old left one never',
      'Nothing, every subtree is still inverted exactly once',
      'The old left subtree is inverted twice, the old right one never',
      'The recursion never ends, because the children keep moving',
    ],
    correct: 2,
    explanation:
      'After the swap, `node.right` is the old left subtree. It was already inverted, and a second time undoes that. To fix it, swap before both calls or after both calls.',
  },
  {
    question: 'Why might you prefer the explicit stack to recursion for a very deep tree?',
    difficulty: 'Hard',
    answers: [
      'Recursion takes O(n²) time on a deep tree',
      'Deep recursion can overflow the call stack',
      'The explicit stack needs only O(1) memory',
      'Recursion cannot return the changed root',
    ],
    correct: 1,
    explanation:
      'Recursion needs one call frame per level. The call stack has a limited size, so a chain of 100,000 nodes can crash the program. An explicit stack lives in normal memory. Both versions take O(n) time.',
    solution: 'Depth first',
  },
];
