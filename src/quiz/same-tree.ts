import type { QuizQuestion } from '../types/quiz';

export const sameTree: QuizQuestion[] = [
  {
    question: 'The code pops a pair and both nodes are null. Why does it continue and not return true?',
    difficulty: 'Easy',
    answers: [
      'Two null nodes do not count as a match',
      'Other pairs may still be waiting to be checked',
      'The children of this pair must be added first',
      'The two trees may have different roots',
    ],
    correct: 1,
    explanation:
      'Two nulls only show that this one branch matches. A different value may still be waiting elsewhere. The code returns true only when no pairs are left.',
  },
  {
    question: '`p` is 4 with a left child 7. `q` is 4 with a right child 7. Why does the code return false?',
    difficulty: 'Easy',
    answers: [
      'It finds a pair with one null and one real node',
      'It finds a pair with two different values',
      'It finds that the trees have different sizes',
      'It finds a pair where both nodes are null',
    ],
    correct: 0,
    explanation:
      'The roots match. Then the code pairs the children by side: 7 with null on the left, and null with 7 on the right. One null in a pair means the shapes differ.',
  },
  {
    question: 'What happens if the code compares `a.val` and `b.val` before it checks for null?',
    difficulty: 'Medium',
    answers: [
      'It returns true for trees with different shapes',
      'It gives the same result, but takes longer',
      'It fails with an error when a pair holds null',
      'It returns false when both trees are equal',
    ],
    correct: 2,
    explanation:
      'A null node has no `val`, so reading it is an error. This happens even for equal trees, because the code also pushes the missing children of the leaves.',
  },
  {
    question: 'Another idea: write down the values of each tree in pre-order, without nulls, and compare the two lists. Why does this fail?',
    difficulty: 'Medium',
    answers: [
      'Equal trees can give their values in a different order',
      'The lists cannot hold the same value more than once',
      'The lists take O(n²) time to build and compare',
      'Trees with different shapes can give the same list',
    ],
    correct: 3,
    explanation:
      'A root 1 with a left child 2 gives `[1, 2]`. A root 1 with a right child 2 gives `[1, 2]` as well. The list shows the values but not the shape. With marks for missing children, it would work.',
  },
  {
    question: 'Both trees are equal, very wide, and not deep. Which solution needs less memory?',
    difficulty: 'Medium',
    answers: [
      'The stack, because its size depends on the height',
      'The queue, because it removes each level as it goes',
      'The queue, because its size depends on the height',
      'Neither, because both hold every pair at once',
    ],
    correct: 0,
    explanation:
      'The queue holds all the pairs of a level, so a wide level costs a lot. The stack holds only a few waiting pairs per level. In a shallow tree, that is little.',
  },
  {
    question: '`p` has n nodes and `q` has m nodes. What is the tightest worst-case bound on the time?',
    difficulty: 'Hard',
    answers: ['O(max(n, m))', 'O(min(n, m))', 'O(n + m)', 'O(n · m)'],
    correct: 1,
    explanation:
      'The code adds new pairs only when both nodes of a pair exist. So it can never go further than the smaller tree. If `p` has 5 nodes and `q` has a million, it stops after a few pairs.',
  },
  {
    question: 'Follow-up: you want to check whether `q` is the mirror image of `p`. Which pairs of children do you add?',
    difficulty: 'Hard',
    answers: [
      '`a.left` with `a.right`, and `b.left` with `b.right`',
      '`a.right` with `b.right`, and then `a.left` with `b.left`',
      '`a.left` with `b.right`, and `a.right` with `b.left`',
      '`b.left` with `a.left`, and `b.right` with `a.right`',
    ],
    correct: 2,
    explanation:
      'In a mirror image, left and right change places at every node. So each left child of `p` must match the right child of `q`. A new order of the same pairs changes nothing.',
  },
];
