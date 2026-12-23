import type { QuizQuestion } from '../types/quiz';

export const reorderList: QuizQuestion[] = [
  {
    question: 'What does 1 → 2 → 3 → 4 → 5 become?',
    difficulty: 'Easy',
    answers: ['1 → 5 → 2 → 4 → 3', '1 → 5 → 4 → 3 → 2', '5 → 1 → 4 → 2 → 3', '1 → 3 → 5 → 2 → 4'],
    correct: 0,
    explanation: 'Take one node from the front, then one from the back, and repeat. The front gives 1, 2, 3 and the back gives 5, 4.',
  },
  {
    question: 'Why does this solution put the nodes in an array?',
    difficulty: 'Easy',
    answers: [
      'To sort the nodes by value before linking them',
      'To keep the old order in case it must be restored',
      'To make new nodes without changing the old ones',
      'To reach nodes from the back as easily as from the front',
    ],
    correct: 3,
    explanation:
      'A singly linked list has no link to the node before. With the array, `nodes[j]` gives any node in O(1). So `j` can walk from the back to the middle.',
    solution: 'Array of nodes',
  },
  {
    question: 'Both solutions take O(n) time. What does the second one, split, reverse and merge, save?',
    difficulty: 'Easy',
    answers: [
      'One full pass over the list',
      'The need for more than one pointer',
      'The O(n) array of nodes',
      'The need to change `next` pointers',
    ],
    correct: 2,
    explanation:
      'It works only with a few pointers, so the extra space is O(1). It still walks the list a few times. A fixed number of passes is still O(n).',
  },
  {
    question: 'Why is the second half reversed?',
    difficulty: 'Medium',
    answers: [
      'So that it has the same length as the first half',
      'So that we can walk it from the old last node backward',
      'So that the middle node becomes the new head',
      'So that its last node links to the first half',
    ],
    correct: 1,
    explanation:
      'The answer needs the nodes n - 1, n - 2, and so on. The links go only forward. After the reversal, walking forward gives exactly this order.',
    solution: 'Split, reverse and merge',
  },
  {
    question: 'The merge loop checks only `second`, not `first`. Why is this safe?',
    difficulty: 'Medium',
    answers: [
      'The first half is never shorter than the second',
      'The first half still leads into the second half',
      'The first half is always one node longer',
      'The first half is checked in the reverse step',
    ],
    correct: 0,
    explanation:
      'For 4 nodes, the halves have 2 and 2 nodes. For 5 nodes, they have 3 and 2. So `second` runs out first or at the same time. If a node is left in the first half, it is already at the end.',
    solution: 'Split, reverse and merge',
  },
  {
    question: 'You forget the line `slow.next = null`. What is wrong with the result for 2 → 4 → 6 → 8?',
    difficulty: 'Hard',
    answers: [
      'The order is 2 → 8 → 6 → 4',
      'The list ends too early, and the 6 is missing',
      'Nothing, because the merge overwrites that link',
      'The list never ends, because a node points to itself',
    ],
    correct: 3,
    explanation:
      'The 4 still points to the 6. In the last round, `first` is 4 and `second` is 6. The code saves the 6 as the node after 4, and then links 6 to it. So 6 points to itself.',
    solution: 'Split, reverse and merge',
  },
  {
    question: 'You start `fast` at `head` and not at `head.next`. What happens for a list of 4 nodes?',
    difficulty: 'Hard',
    answers: [
      'The halves have 2 and 2 nodes, as before',
      'The halves have 3 and 1 nodes, and the result is wrong',
      'The halves have 3 and 1 nodes, and the result is still right',
      'The halves have 1 and 3 nodes, and the result is wrong',
    ],
    correct: 2,
    explanation:
      '`slow` now stops at the third node, one node later than before. For 2 → 4 → 6 → 8, the merge puts 8 after 2, and 4 → 6 is already in the right order. Lists with an odd length are split as before.',
    solution: 'Split, reverse and merge',
  },
];
