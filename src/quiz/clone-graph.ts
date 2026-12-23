import type { QuizQuestion } from '../types/quiz';

export const cloneGraph: QuizQuestion[] = [
  {
    question: 'What does `copies` store?',
    difficulty: 'Easy',
    answers: ['Each old node → its copy', 'Each copy → its old node', 'Each value → the old node', 'Each old node → its neighbors'],
    correct: 0,
    explanation:
      'When we link a copy, we have an old neighbor and need its copy. So the old node is the key. The same lookup also tells us which nodes already have a copy.',
  },
  {
    question: 'What must be true for the result to be a deep copy?',
    difficulty: 'Easy',
    answers: [
      'Each new node has a new value',
      'The new graph has no cycles',
      'No new node points to an old node',
      'The new graph uses less memory',
    ],
    correct: 2,
    explanation:
      'A deep copy is fully separate. If a new node kept an old neighbor, a change to the old graph would show up in the copy. The values and the cycles stay the same.',
  },
  {
    question: 'Why does this solution link the neighbors in a second pass?',
    difficulty: 'Medium',
    answers: [
      'The first pass does not reach every node',
      'By then every node has a copy to link to',
      'One pass can never copy a graph with a cycle',
      'The stack returns the neighbors in reverse order',
    ],
    correct: 1,
    explanation:
      'During pass 1, a neighbor may not have a copy yet. After pass 1, `copies` has all of them, so linking is a simple lookup. One pass can work too, as the BFS solution shows, but it must create missing copies on the way.',
    solution: 'Copy nodes, then edges',
  },
  {
    question: 'A graph has 4 nodes and 4 undirected edges. How many links does the second pass add in total?',
    difficulty: 'Medium',
    answers: ['`4`', '`16`', '`12`', '`8`'],
    correct: 3,
    explanation:
      'Each undirected edge is in two neighbor lists, one at each end. So 4 edges give 2 · 4 = 8 links. This is why the pass costs O(V + E), and not O(V²).',
    solution: 'Copy nodes, then edges',
  },
  {
    question: 'You want to use `val` as the key in `copies`, not the node itself. When is that safe?',
    difficulty: 'Medium',
    answers: [
      'When the graph has no cycles',
      'When the values are sorted',
      'When all the values are different',
      'When every node has a neighbor',
    ],
    correct: 2,
    explanation:
      "If two nodes both have the value 5, the second one would find the first one's copy. Two nodes would become one. The node itself is always a safe key, because each node is a different object.",
  },
  {
    question: 'You move the line that links the two copies inside the `if` that creates a new copy. What goes wrong?',
    difficulty: 'Hard',
    answers: [
      'Links to nodes that already have a copy are lost',
      'Each link is added twice, once from each end',
      'The queue never gets empty when there is a cycle',
      'Some nodes of the graph never get a copy',
    ],
    correct: 0,
    explanation:
      'In a triangle 1, 2, 3, node 1 creates the copies of 2 and 3 and links to them. Then node 2 finds that 1 and 3 already have copies, so it adds no links. The copies of 2 and 3 end with empty neighbor lists.',
    solution: 'One BFS',
  },
  {
    question: "Follow-up: you write a recursive DFS version. When must a node's copy go into `copies`?",
    difficulty: 'Hard',
    answers: [
      'After all its neighbors are copied',
      'After all its neighbors are linked',
      'When the node is reached a second time',
      'Before the calls for its neighbors',
    ],
    correct: 3,
    explanation:
      'The graph is undirected, so a neighbor leads straight back to the node. If the copy is not stored yet, the call starts the same node again and the recursion never ends. Its links can be filled in later.',
  },
];
