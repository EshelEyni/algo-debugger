import type { QuizQuestion } from '../types/quiz';

export const lruCache: QuizQuestion[] = [
  {
    question: 'What does the map store in the linked list solution?',
    difficulty: 'Easy',
    answers: ['Key → its position in the list', 'Key → its node in the list', 'Value → its key', 'Key → the time of its last use'],
    correct: 1,
    explanation:
      'The map takes us straight to the node, so we never search the list. A position would not help: positions change on every move, and a linked list cannot jump to one.',
    solution: 'Map and linked list',
  },
  {
    question: 'In the first solution, which key is at the front of `order`?',
    difficulty: 'Easy',
    answers: [
      'The key that was added to the cache first',
      'The key that has gone unused the longest',
      'The key that was used most recently',
      'The key that was used the fewest times',
    ],
    correct: 1,
    explanation:
      'Every use moves a key to the end, so the front holds the least recently used one. The key that was added first may have been used since then. It would then be further back.',
    solution: 'Map and order array',
  },
  {
    question: 'What makes `get` slow in the first solution when the cache is big?',
    difficulty: 'Medium',
    answers: [
      'Checking whether the key is in the map',
      'Adding the key at the end of `order`',
      'Finding the key in `order` and removing it',
      'Reading the value of the key from the map',
    ],
    correct: 2,
    explanation:
      'The code scans `order` for the key, and the removal closes the gap. Both can touch every key, so the call is O(n). The map lookup and the add at the end are O(1) on average.',
    solution: 'Map and order array',
  },
  {
    question: 'Why is the linked list doubly linked and not singly linked?',
    difficulty: 'Medium',
    answers: [
      'The code searches the list from both ends',
      'Only then can you add a node at the end in O(1)',
      'The map needs one link for each direction',
      'To unlink a node, you need its previous node',
    ],
    correct: 3,
    explanation:
      'Unlinking a node means `prev` must point to `next`. With only `next` links, you would walk from the start to find the previous node, which is O(n). Adding at the end only needs a pointer to the end.',
    solution: 'Map and linked list',
  },
  {
    question: 'The capacity is 2. The calls are `put(1, 1)`, `put(2, 2)`, `put(1, 5)`, `put(3, 3)`. What do `get(1)` and `get(2)` return now?',
    difficulty: 'Medium',
    answers: ['`5` and `-1`', '`-1` and `2`', '`1` and `-1`', '`5` and `2`'],
    correct: 0,
    explanation: '`put(1, 5)` updates key 1 and also counts as a use. So key 2 is now the least recently used, and `put(3, 3)` removes it.',
  },
  {
    question: 'The map already goes from key to node. Why does each node also store its key?',
    difficulty: 'Hard',
    answers: [
      'To delete the right map entry when the node is evicted',
      'To check that the map returned the right node',
      'To keep the nodes of the list sorted by their key',
      'To tell the two dummy nodes from the real nodes',
    ],
    correct: 0,
    explanation:
      'Eviction starts at the list: the code takes the node after `left`. It must then remove that key from the map. Without the key in the node, it would have to search the whole map.',
    solution: 'Map and linked list',
  },
  {
    question: 'Suppose `put` does not unlink the old node when the key already exists. What goes wrong?',
    difficulty: 'Hard',
    answers: [
      'The next `get` of that key returns the old value',
      'The map holds two entries for the same key',
      'The old node can later evict a key that is still fresh',
      'The new node is added at the least recent end',
    ],
    correct: 2,
    explanation:
      'The map points to the new node, so `get` still works at first. But the old node drifts to the front of the list. When it is evicted, its key is deleted from the map, although the new node was used recently.',
    solution: 'Map and linked list',
  },
];
