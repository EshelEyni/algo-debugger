import type { QuizQuestion } from '../types/quiz';

export const binaryTreeMaximumPathSum: QuizQuestion[] = [
  {
    question: 'Why does `best` start at −∞ and not at 0?',
    difficulty: 'Easy',
    answers: [
      'If the tree is empty, the answer is −∞',
      'If all values are negative, the answer is negative',
      'If the root is 0, it would not be counted',
      'If a branch is negative, it must be added too',
    ],
    correct: 1,
    explanation:
      'The path must have at least one node. For a tree with only the node -3, the answer is -3. With a start of 0, the code would return 0, and no path has that sum.',
  },
  {
    question: 'What does the gain of a node mean?',
    difficulty: 'Easy',
    answers: [
      'The best sum of a path that starts there and goes down',
      'The best sum of any path in the subtree under it',
      'The sum of all the values in the subtree under it',
      'The best sum of a path from the root down to it',
    ],
    correct: 0,
    explanation:
      'The gain is what the node can offer to its parent. So the path must start at the node and go down one side. The best path anywhere in the tree is stored in `best`.',
  },
  {
    question: 'Why does the code turn a negative child gain into 0?',
    difficulty: 'Medium',
    answers: [
      'A path is not allowed to have a negative sum',
      'A negative gain means that the child is missing',
      'The parent must always use both of its sides',
      'Leaving out that side gives a bigger sum',
    ],
    correct: 3,
    explanation:
      'The path may stop at the current node, so it does not have to go into a child. Adding a negative gain only makes the sum smaller. The value of the node itself is never cut, so a sum can still be negative.',
  },
  {
    question: 'For which kind of tree does the first solution take O(n²) time?',
    difficulty: 'Medium',
    answers: [
      'A perfect tree, with every level full',
      'A tree that is one long chain',
      'A tree with only negative values',
      'A tree where all values are equal',
    ],
    correct: 1,
    explanation:
      'The helper walks everything under each node. In a chain, that is about n, n - 1, n - 2 nodes and so on, which adds up to about n²/2. In a perfect tree, the sum is only about n log n. The values do not change the number of steps.',
    solution: 'Gains at every node',
  },
  {
    question: 'The tree is `[5, 4, 8, 11, null, 13, 4]`, in level order. What is the maximum path sum?',
    difficulty: 'Medium',
    answers: ['45', '26', '41', '25'],
    correct: 2,
    explanation:
      'The best path is `11 → 4 → 5 → 8 → 13`, with the sum 41. The sum of all the nodes is 45, but a path cannot fork at 8 to take both 13 and 4 and also go up to 5.',
  },
  {
    question: 'Suppose the code stored `left + node.val + right` as the gain. The root is 1, its only child is 2, and the children of 2 are 3 and 4. What would it return?',
    difficulty: 'Hard',
    answers: ['9', '7', '10', '8'],
    correct: 2,
    explanation:
      'Node 2 would store 3 + 2 + 4 = 9, and the root would add its 1 and get 10. But that shape forks at 2 and also goes up, so it is not a path. The right answer is 9, for `3 → 2 → 4`.',
    solution: 'One post-order pass',
  },
  {
    question: 'Follow-up: the path must now start and end at a leaf. Which part of the code is no longer right?',
    difficulty: 'Hard',
    answers: [
      'Handling the children before their parent',
      'Cutting a negative child gain to 0',
      'Starting `best` at −∞',
      'Passing only the bigger side to the parent',
    ],
    correct: 1,
    explanation:
      'A gain of 0 means "stop here", but now the path must go on down to a leaf, even if the sum gets smaller. The other parts stay. You also need care for nodes with only one child.',
  },
];
