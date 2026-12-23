import type { QuizQuestion } from '../types/quiz';

export const validateBinarySearchTree: QuizQuestion[] = [
  {
    question: 'Why is it not enough to compare each node with its own two children?',
    difficulty: 'Easy',
    answers: [
      'A node can have the same value as its sibling',
      'A node with one child cannot be compared',
      'A node can be compared only after its children',
      'A node can break the rule for an ancestor higher up',
    ],
    correct: 3,
    explanation:
      'Take a root 5 with a right child 6, and a left child 3 under the 6. The 3 is smaller than 6, so that pair looks fine. But 3 is in the right subtree of 5, where all values must be bigger than 5.',
  },
  {
    question: 'What does `prev` hold in the in-order solution?',
    difficulty: 'Easy',
    answers: [
      'The value of the parent of this node',
      'The value visited just before this one',
      'The value of the left child of this node',
      'The smallest value visited so far',
    ],
    correct: 1,
    explanation:
      'An in-order walk of a valid BST gives the values from smallest to biggest. So each value only needs to be compared with the one before it. That is often not the parent.',
    solution: 'In-order walk',
  },
  {
    question: 'The code returns false when `node.val <= prev`. What if it used `<` instead?',
    difficulty: 'Medium',
    answers: [
      'Trees with negative values would be rejected',
      'The leftmost node would always be rejected',
      'Trees with equal values would be accepted',
      'Nothing, because equal values are never next to each other',
    ],
    correct: 2,
    explanation:
      'In this problem, a BST needs strictly bigger and strictly smaller values. A root 2 with a left child 2 is not valid. The walk gives 2, 2, and `2 < 2` is false, so nothing would stop it.',
    solution: 'In-order walk',
  },
  {
    question: 'The root is 5. Its right child is 6, and the left child of 6 is 3. What range does the code store for the 3?',
    difficulty: 'Medium',
    answers: ['`(−∞, 6)`', '`(5, 6)`', '`(5, ∞)`', '`(−∞, 5)`'],
    correct: 1,
    explanation:
      'Going right from 5 sets the low bound to 5. Going left from 6 sets the high bound to 6 and keeps the low bound. The 3 is not above 5, so the tree is not valid.',
    solution: 'Bounds per node',
  },
  {
    question: 'For which tree does the stack of the in-order walk hold all n nodes at once?',
    difficulty: 'Medium',
    answers: [
      'A chain of right children',
      'A perfect tree, with every level full',
      'A root with two chains of equal length',
      'A chain of left children',
    ],
    correct: 3,
    explanation:
      'The walk pushes nodes as long as it can go left. In a chain of left children, it pushes all n nodes before the first pop. In a chain of right children, each node is popped before the next one is pushed.',
    solution: 'In-order walk',
  },
  {
    question: 'The root is 5, with the children 3 and 8. Node 3 has the children 2 and 6. At which node does the in-order walk return false?',
    difficulty: 'Hard',
    answers: ['`5`', '`6`', '`3`', '`8`'],
    correct: 0,
    explanation:
      'The walk visits 2, 3, 6 and then 5. The 6 is the node in the wrong place, but it is bigger than 3, so it passes. The mistake shows only at 5, because `5 <= 6`.',
    solution: 'In-order walk',
  },
  {
    question: 'In a language with fixed-size integers, you start `prev` with the smallest possible integer, not with −∞. Which valid tree is now rejected?',
    difficulty: 'Hard',
    answers: [
      'A single node that holds the biggest integer',
      'Two nodes that both hold the smallest integer',
      'A chain in which all values are negative',
      'A single node that holds the smallest integer',
    ],
    correct: 3,
    explanation:
      'The first check is `node.val <= prev`. If the first value equals the start value, it is true, and the code returns false. A fix is to start with "no value yet". Two equal nodes are not a valid BST in any case.',
  },
];
