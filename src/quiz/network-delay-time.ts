import type { QuizQuestion } from '../types/quiz';

export const networkDelayTime: QuizQuestion[] = [
  {
    question: 'Each node has a shortest time. Why is the answer the biggest of these times?',
    difficulty: 'Easy',
    answers: [
      'The signal visits the nodes one after another',
      'The last node to get the signal decides the end',
      'The biggest time belongs to the node with most edges',
      'The signal must come back to the start node',
    ],
    correct: 1,
    explanation:
      'The signal travels on all edges at the same time. So the times do not add up. All nodes have the signal at the moment when the slowest one gets it.',
  },
  {
    question: 'All entries of `dist` except the start are ∞ at first. What does ∞ mean here?',
    difficulty: 'Easy',
    answers: [
      'This node can never be reached',
      'This node has no outgoing edges',
      'The time to this node is final',
      'No path to this node is known yet',
    ],
    correct: 3,
    explanation:
      'Any real time is smaller than ∞, so the first path found always replaces it. A node that is still ∞ after all the rounds cannot be reached. Then the function returns -1.',
    solution: 'Bellman-Ford',
  },
  {
    question: 'Why are n - 1 rounds always enough?',
    difficulty: 'Medium',
    answers: [
      'A shortest path has at most n - 1 edges',
      'The network has at most n - 1 edges in total',
      'Each round makes exactly one time final',
      'Each node has at most n - 1 neighbors',
    ],
    correct: 0,
    explanation:
      'Going back to a node can never make a path shorter here, so a shortest path visits each node at most once. That means at most n - 1 edges. Each round makes the best paths right for at least one more edge.',
    solution: 'Bellman-Ford',
  },
  {
    question: 'A popped node is already in `dist`. Why does the code just skip it?',
    difficulty: 'Medium',
    answers: [
      'A node in `dist` has no neighbors left to push',
      'The heap returned the pairs in the wrong order',
      'An earlier pop gave it a time that is no worse',
      'A second visit means that there is a cycle',
    ],
    correct: 2,
    explanation:
      'A node can wait in the heap several times, once for each path that found it. The smallest time comes out first and is final. The later pairs for that node are old and cannot help.',
    solution: 'Dijkstra',
  },
  {
    question: 'There are E edges. At most how many pairs can this code push to the heap, counting the start pair?',
    difficulty: 'Medium',
    answers: ['`V`', '`V + 1`', '`2E`', '`E + 1`'],
    correct: 3,
    explanation:
      'Each node handles its outgoing edges only once, when its time becomes final. So each edge adds at most one pair. A node can be in the heap more than once, which is why V is not the limit.',
    solution: 'Dijkstra',
  },
  {
    question:
      'You change the code to store a time in `dist` when a node is pushed, and never change it. What do `times = [[1, 2, 5], [1, 3, 1], [3, 2, 1]]`, `n = 3`, `k = 1` give?',
    difficulty: 'Hard',
    answers: ['`2`', '`5`', '`6`', '`1`'],
    correct: 1,
    explanation:
      'Node 1 pushes node 2 with time 5, and that time would be fixed at once. The better path 1 → 3 → 2 takes only 2, but it is found later. So a time is final only when it is popped, not when it is pushed.',
    solution: 'Dijkstra',
  },
  {
    question: 'Follow-up: some edges have a negative time, but no cycle has a negative sum. Which solution still gives the right times?',
    difficulty: 'Hard',
    answers: ['Only Bellman-Ford', 'Only Dijkstra', 'Both solutions', 'Neither solution'],
    correct: 0,
    explanation:
      'Dijkstra makes a time final when it is popped, because no waiting path can be faster. A negative edge breaks this: a longer path can become shorter later. Bellman-Ford makes nothing final early, so n - 1 rounds are still enough.',
  },
];
