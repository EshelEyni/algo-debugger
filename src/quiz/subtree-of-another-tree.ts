import type { QuizQuestion } from '../types/quiz';

export const subtreeOfAnotherTree: QuizQuestion[] = [
  {
    question: 'In `root`, node 2 has the children 4 and 5, and node 4 has a child 6. `subRoot` is 2 with the children 4 and 5. Why is the answer false?',
    difficulty: 'Easy',
    answers: [
      'A subtree must start at a child of the root',
      'A subtree must end at the lowest level',
      'A subtree must have more than three nodes',
      'A subtree must include all the nodes under it',
    ],
    correct: 3,
    explanation: 'The subtree at node 2 also holds the 6. So it has four nodes, and `subRoot` has three. You cannot cut off a part at the bottom.',
  },
  {
    question: 'When `a` or `b` is null, the helper returns whether `a` and `b` are the same. When is that true?',
    difficulty: 'Easy',
    answers: ['When exactly one is null', 'When both have the same value', 'Only when both are null', 'Never, it is always false'],
    correct: 2,
    explanation:
      'At this point, at least one of them is null. They are the same only if the other one is null too. That means both trees end at the same place.',
    solution: 'Compare at every node',
  },
  {
    question: 'Which input makes the first solution do the most work per node?',
    difficulty: 'Medium',
    answers: [
      'Both trees have the same value almost everywhere',
      'All the values in both trees are different',
      '`subRoot` has only one node',
      '`subRoot` has a root value that is not in `root`',
    ],
    correct: 0,
    explanation:
      'The helper stops at the first difference. With repeated values, it goes deep before it finds one, and it does so at many nodes. That is how O(n · m) happens. With different values, most checks end after one step.',
    solution: 'Compare at every node',
  },
  {
    question: 'Why does the serialized list have a "#" for each missing child?',
    difficulty: 'Medium',
    answers: [
      'Without it, the pre-order walk would not reach all the nodes',
      'Without it, equal values in the tree could not be stored',
      'Without it, the two lists would always have the same length',
      'Without it, trees with different shapes could give the same list',
    ],
    correct: 3,
    explanation:
      'Take 1 with a left child 2, and 1 with a right child 2. Without the marks, both give `1, 2`. With them, the lists are `1, 2, #, #, #` and `1, #, 2, #, #`.',
    solution: 'Serialize and match',
  },
  {
    question: 'What is one advantage of comparing at every node over serializing?',
    difficulty: 'Medium',
    answers: [
      'It never visits a node twice',
      'It needs only O(h) extra space',
      'It takes O(n + m) time in the worst case',
      'It is the only one that allows repeated values',
    ],
    correct: 1,
    explanation:
      'The first solution keeps only a stack and the calls of the helper. Serializing first builds two full lists, which takes O(n + m) space. Both solutions work with repeated values.',
  },
  {
    question: 'You join each list into one string with no separators, to use a built-in string search. What can go wrong?',
    difficulty: 'Hard',
    answers: [
      'The "#" marks can no longer show the missing children',
      'The value `2` can match the end of the value `12`',
      'The string search cannot find a match at the very end',
      'The search finds only subtrees on the left side',
    ],
    correct: 1,
    explanation:
      'A tree with only 12 gives `12##`. A tree with only 2 gives `2##`, which is found inside it. But 2 is not in the tree. In a list, `12` and `2` are separate items, so they never match.',
    solution: 'Serialize and match',
  },
  {
    question: 'The pattern matches a run in the list of `root`. Why can that run not stop in the middle of a subtree?',
    difficulty: 'Hard',
    answers: [
      'The code compares the sizes of the two subtrees before it matches',
      'Each subtree ends with a mark that appears nowhere else in the list',
      'The code checks that the next item after the run is a "#"',
      'Equal lists fill the same places, so both trees are complete at once',
    ],
    correct: 3,
    explanation:
      'Every value opens two places for children, and every item fills one place. A tree is complete when no place is open. The run and the pattern have the same items, so their open places reach zero at the same moment.',
    solution: 'Serialize and match',
  },
];
