import type { QuizQuestion } from '../types/quiz';

export const constructBinaryTreeFromPreorderAndInorderTraversal: QuizQuestion[] = [
  {
    question: 'Which value is always the root of the whole tree?',
    difficulty: 'Easy',
    answers: [
      'The first value of `inorder`',
      'The first value of `preorder`',
      'The middle value of `inorder`',
      'The last value of `preorder`',
    ],
    correct: 1,
    explanation:
      'Pre-order visits a node before both of its subtrees, so the root comes first. In `inorder`, the root is between its two subtrees. That is the middle only if both have the same size.',
  },
  {
    question: 'Why is `preorder` alone not enough to build the tree?',
    difficulty: 'Easy',
    answers: [
      'Several different trees can have the same `preorder`',
      'The root cannot be found in `preorder`',
      '`preorder` does not contain the leaves',
      '`preorder` does not contain repeated values',
    ],
    correct: 0,
    explanation:
      'Take `preorder = [1, 2]`. The 2 could be the left child or the right child of 1. `inorder` decides: `[2, 1]` means left, and `[1, 2]` means right.',
  },
  {
    question: 'A job covers `inorder[2..9]`, and its root is found at index 5. How many nodes are in the left subtree?',
    difficulty: 'Medium',
    answers: ['4', '5', '3', '2'],
    correct: 2,
    explanation:
      'The left subtree is everything in the range before the root: indexes 2, 3 and 4. The right subtree has indexes 6 to 9, which is 4 nodes.',
    solution: 'Split by the root',
  },
  {
    question: 'The code pushes the right job first and the left job after it. Why does this order matter?',
    difficulty: 'Medium',
    answers: [
      'The left subtree is smaller, so its job is finished sooner',
      'The right job needs the left child to be linked already',
      'The range in `inorder` must be cut from the right end first',
      '`preorder` lists the left subtree first, so its job must run first',
    ],
    correct: 3,
    explanation:
      'The next unused value of `preorder` is taken as the root of the job that runs now. After a root, `preorder` lists its whole left subtree. The stack gives back the last job first, so the left job goes on top.',
    solution: 'Split by the root',
  },
  {
    question: 'How can you lower the time of the first solution from O(n²) to O(n)?',
    difficulty: 'Medium',
    answers: [
      'Sort `inorder` first and use binary search in it',
      'Search only between `l` and `r`, not in the whole array',
      'Build a map from each value to its index in `inorder`',
      'Use a queue for the jobs in place of a stack',
    ],
    correct: 2,
    explanation:
      'The slow part is the search for each root in `inorder`. A map finds the index in O(1) on average. A search between `l` and `r` can still be long: in a chain of left children, the root is always at the far end.',
    solution: 'Split by the root',
  },
  {
    question: 'The problem says that all values are unique. What could go wrong with repeated values?',
    difficulty: 'Hard',
    answers: [
      'The first value of `preorder` might not be the root',
      'The two arrays could have different lengths',
      'The `preorder` values would no longer be in order',
      'A root could match several places in `inorder`',
    ],
    correct: 3,
    explanation:
      'Take `preorder = [1, 1]` and `inorder = [1, 1]`. The root could be the first or the second 1 of `inorder`. So the other 1 could be on either side, and the tree is not unique.',
  },
  {
    question: '`preorder = [3, 9, 20, 15, 7]` and `inorder = [9, 3, 15, 20, 7]`. The stack holds 3 and 9, and the next node is 20. What happens?',
    difficulty: 'Hard',
    answers: [
      '9 and 3 are popped, and 20 becomes the right child of 3',
      '9 is popped, and 20 becomes the right child of 9',
      '9 is popped, and 20 becomes the left child of 3',
      'Nothing is popped, and 20 becomes the left child of 9',
    ],
    correct: 0,
    explanation:
      'The top 9 equals the next value of `inorder`, so it is popped. Then the top 3 equals the value after that, so it is popped too. The new node becomes the right child of the last node popped, which is 3.',
    solution: 'One pass with a stack',
  },
];
