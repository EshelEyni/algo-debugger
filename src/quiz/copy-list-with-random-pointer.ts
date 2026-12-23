import type { QuizQuestion } from '../types/quiz';

export const copyListWithRandomPointer: QuizQuestion[] = [
  {
    question: 'Why is it wrong to write `copy.random = curr.random`?',
    difficulty: 'Easy',
    answers: [
      'The copy would point into the original list',
      '`curr.random` can be null, and that fails',
      '`curr.random` changes during the walk',
      'The copy would always point to itself',
    ],
    correct: 0,
    explanation: '`curr.random` is an original node. A deep copy must not point to any original node. So we need the copy of that node.',
  },
  {
    question: 'What does the map store?',
    difficulty: 'Easy',
    answers: [
      'Original node → its copy',
      'Node index → the copy at this index',
      'Copy → its original node',
      'Node value → the copy with this value',
    ],
    correct: 0,
    explanation:
      'We have an original node, like `curr.random`, and need its copy. So the original is the key. Values cannot be keys, because two nodes can have the same value.',
    solution: 'Hash map',
  },
  {
    question: 'Why does pass 1 not set the `random` pointers too?',
    difficulty: 'Medium',
    answers: [
      'The `random` pointer may lead back to an earlier node',
      'The map can hold only one pointer for each node',
      'The `next` pointers must be tested first',
      'The copy of the `random` node may not exist yet',
    ],
    correct: 3,
    explanation:
      '`random` can point to a node further on in the list, and pass 1 has not made its copy yet. After pass 1, every copy is in the map, so pass 2 can link them in any order.',
    solution: 'Hash map',
  },
  {
    question: 'In pass 2, why is `curr.random.next` the copy of `curr.random`?',
    difficulty: 'Medium',
    answers: [
      'Pass 1 made each `random` point to a copy',
      'Pass 1 put each copy right after its original',
      'The next original node is used as a copy',
      '`random` always points one node back',
    ],
    correct: 1,
    explanation:
      "After pass 1 the list is A → A' → B → B'. If `random` of A is B, then `B.next` is B', the copy we need. The list itself does the work of the map.",
    solution: 'Interleave',
  },
  {
    question: 'The interleave solution needs no map. What is the price for that?',
    difficulty: 'Medium',
    answers: [
      'It cannot handle a `random` that is null',
      'Its time grows from O(n) to O(n²)',
      'It changes the original list while it runs',
      'It returns copies that share nodes with the original',
    ],
    correct: 2,
    explanation:
      'Pass 1 puts the copies between the original nodes, and pass 3 takes them out again. If other code reads the list during this time, it sees the copies too. The time is still O(n).',
  },
  {
    question: 'You skip pass 3 and return `head.next`. What is wrong with the copy?',
    difficulty: 'Hard',
    answers: [
      'The copies come in reverse order',
      'The `random` of a copy can lead to an original node',
      'The `next` of a copy can lead to an original node',
      'The first copy is missing from the result',
    ],
    correct: 2,
    explanation:
      "Without the split, the list is still A → A' → B → B'. So `A'.next` is B, which is an original node. The `random` pointers are fine, because pass 2 has already set them to copies.",
    solution: 'Interleave',
  },
  {
    question: 'You join passes 2 and 3 in one loop: set `random` for a node, then split that node off. Which `random` pointers can be wrong?',
    difficulty: 'Hard',
    answers: ['Pointers that are null', 'Pointers to a later node', 'Pointers to the node itself', 'Pointers to an earlier node'],
    correct: 3,
    explanation:
      'An earlier node is already split, so its `next` is an original node again and not its copy. Then `curr.random.next` gives the wrong node. Later nodes and the node itself still have their copy right after them.',
    solution: 'Interleave',
  },
];
