import type { QuizQuestion } from '../types/quiz';

export const mergeKSortedLists: QuizQuestion[] = [
  {
    question: 'What does `heads[i]` hold during the merge?',
    difficulty: 'Easy',
    answers: [
      'The last node of list `i` that was merged',
      'The first node of list `i` that is not merged yet',
      'The smallest node of all the lists',
      'The number of nodes left in list `i`',
    ],
    correct: 1,
    explanation:
      'Each list is sorted, so its first unmerged node is its smallest one left. When that node is merged, `heads[i]` moves to the next node.',
    solution: 'Pick the smallest head',
  },
  {
    question: 'There are N nodes in k lists. What is the time complexity of the first solution?',
    difficulty: 'Easy',
    answers: ['O(N log k)', 'O(N + k)', 'O(N log N)', 'O(N · k)'],
    correct: 3,
    explanation: 'Each round merges one node, so there are N rounds. Each round looks at all k heads to find the smallest.',
    solution: 'Pick the smallest head',
  },
  {
    question: 'The inner loop also tests whether `minIndex` (`min_index` in Python) is still -1. What is that test for?',
    difficulty: 'Medium',
    answers: [
      'It ends the merge when all lists are empty',
      'It skips the lists that are already empty',
      'It accepts the first head that is not null',
      'It keeps equal values in their first order',
    ],
    correct: 2,
    explanation:
      'At the start of a round there is no smallest head to compare with. So the first real head is taken as the smallest so far. A separate check after the loop ends the merge.',
    solution: 'Pick the smallest head',
  },
  {
    question: 'Why is merging in pairs O(N log k)?',
    difficulty: 'Medium',
    answers: [
      'Each node finds its place in the result with a binary search',
      'Each merge of two lists looks at only log k nodes',
      'Each round halves the number of nodes that are left',
      'Each round touches at most N nodes and halves the number of lists',
    ],
    correct: 3,
    explanation:
      'With 8 lists, the rounds leave 4, 2 and 1 lists. That is log₂ 8 = 3 rounds, and each one costs O(N). The nodes never get fewer; only the lists do.',
    solution: 'Merge in pairs',
  },
  {
    question: 'You start with 5 lists. How many rounds of the outer loop does merging in pairs need?',
    difficulty: 'Medium',
    answers: ['2', '3', '4', '5'],
    correct: 1,
    explanation:
      'The number of lists goes 5 → 3 → 2 → 1. In a round with an odd number, the last list is merged with an empty list, so it just moves on to the next round.',
    solution: 'Merge in pairs',
  },
  {
    question: 'Another idea: keep one result list and merge the k lists into it, one after another. What is the worst-case time?',
    difficulty: 'Hard',
    answers: [
      'O(N · k), because early nodes are walked again in later merges',
      'O(N log k), because the order of the merges does not change the cost',
      'O(N), because every node is linked into the result only once',
      'O(N + k), because each of the lists is merged only once',
    ],
    correct: 0,
    explanation:
      'The result grows, and each merge may walk all of it again. A node from the first list can be passed in up to k - 1 merges. In pairs, a node takes part in only about log k merges.',
  },
  {
    question: 'Follow-up: you keep the current heads in a min-heap. What are the time and the extra space?',
    difficulty: 'Hard',
    answers: ['O(N log k) time, O(k) space', 'O(N log N) time, O(N) space', 'O(N · k) time, O(k) space', 'O(N log k) time, O(N) space'],
    correct: 0,
    explanation:
      'The heap holds at most one node per list, so its size is at most k. Each of the N nodes is pushed and popped once, and each of these costs O(log k).',
  },
];
