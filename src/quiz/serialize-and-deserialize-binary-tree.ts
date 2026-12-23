import type { QuizQuestion } from '../types/quiz';

export const serializeAndDeserializeBinaryTree: QuizQuestion[] = [
  {
    question: 'Why does the string contain an "N" for each missing child?',
    difficulty: 'Easy',
    answers: [
      'Without it, the string could not be split into values',
      'Without it, the leaves would be missing from the string',
      'Without it, negative values could not be written',
      'Without it, different trees could give the same string',
    ],
    correct: 3,
    explanation:
      'Take a root 1 with a child 2. Without the marks, the string is `1,2` whether the 2 is on the left or on the right. The marks keep the shape.',
  },
  {
    question: 'What goes wrong if the values are joined with no comma between them?',
    difficulty: 'Easy',
    answers: [
      '12 looks the same as 1 followed by 2',
      'The string gets longer than before',
      'The "N" marks can no longer be written',
      'The values come back in reverse order',
    ],
    correct: 0,
    explanation: 'Values can have more than one digit. The text `12N` could mean 12 and N, or 1, 2 and N. The comma shows where each value ends.',
  },
  {
    question: 'What does the `waiting` queue hold while the level-order solution rebuilds the tree?',
    difficulty: 'Medium',
    answers: [
      'New nodes that have no parent yet',
      'Values that are not turned into nodes yet',
      'New nodes whose children are not read yet',
      'Missing children that must be skipped',
    ],
    correct: 2,
    explanation:
      'Each node that leaves the queue takes the next two values as its left and right child. The new children then wait for their own turn. The queue keeps the same order as the string.',
    solution: 'Level order',
  },
  {
    question: 'The root is 1, and its only child is 2, on the right. What does the level-order solution write?',
    difficulty: 'Medium',
    answers: ['`1,N,2`', '`1,2,N,N`', '`1,N,N,2,N,N`', '`1,N,2,N,N`'],
    correct: 3,
    explanation:
      'The root adds its two children to the queue: null and 2. They give `N` and `2`. Then node 2 adds two nulls, which give the last two marks. The code does not cut the marks at the end.',
    solution: 'Level order',
  },
  {
    question: 'A tree has n nodes. How many "N" marks does the string have, in both formats?',
    difficulty: 'Medium',
    answers: ['n', 'n + 1', '2n', 'n - 1'],
    correct: 1,
    explanation:
      'The n nodes have 2n child places. Of these, n - 1 hold a real node, because every node except the root is a child. The other n + 1 places are empty. So the string has 2n + 1 parts, which is still O(n).',
  },
  {
    question: 'While rebuilding, the pre-order solution puts the right slot on the stack and then the left slot. What tree do you get if you swap these two pushes?',
    difficulty: 'Hard',
    answers: ['The mirror image of the tree', 'The same tree as before', 'A chain of right children', 'Only the left half of the tree'],
    correct: 0,
    explanation:
      'The right slot would be on top, so it would be filled first. But the string lists the left subtree first. So every left subtree goes to the right side, and every right subtree to the left.',
    solution: 'Pre-order',
  },
  {
    question: 'Follow-up: the tree is now a BST with unique values. What can you leave out of the pre-order string?',
    difficulty: 'Hard',
    answers: ['All the commas', 'All the leaves', 'All the "N" marks', 'All the right subtrees'],
    correct: 2,
    explanation:
      'In a BST, the values show the side. In `5,3,8`, the 3 is smaller than 5, so it is on the left, and the 8 is on the right. So the pre-order values alone are enough to rebuild the tree.',
    solution: 'Pre-order',
  },
];
