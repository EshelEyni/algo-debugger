import type { QuizQuestion } from '../types/quiz';

export const minCostToConnectAllPoints: QuizQuestion[] = [
  {
    question: 'How many connections does the final result have for n points?',
    difficulty: 'Easy',
    answers: ['`n`', '`n / 2`', '`n(n - 1) / 2`', '`n - 1`'],
    correct: 3,
    explanation:
      'The result is a tree, because there is exactly one simple path between any two points. A tree on n points has n - 1 edges. One more would make a cycle, and one less would leave a point out.',
  },
  {
    question: 'What does `best[i]` hold for a point outside the tree?',
    difficulty: 'Easy',
    answers: [
      'The cheapest path cost from point 0 to it',
      'The cheapest known cost to attach it to the tree',
      'The cost to connect it straight to point 0',
      'The total cost of the tree after it is added',
    ],
    correct: 1,
    explanation:
      'The point may attach to any point in the tree. So `best[i]` is the smallest distance to one of them. Each new tree point may lower it.',
    solution: 'Prim',
  },
  {
    question: 'Two ends of an edge have the same root. Why does the code skip the edge?',
    difficulty: 'Medium',
    answers: [
      'It costs more than any edge that is left',
      'It was already added in the other direction',
      'It adds to the cost but connects no new points',
      'It would join two groups that must stay apart',
    ],
    correct: 2,
    explanation:
      'The two points are already connected by cheaper or equal edges. Adding this edge would only close a cycle and raise the total. The edges that come later cost the same or more, so this one is not the most expensive.',
    solution: 'Kruskal',
  },
  {
    question: 'You have 10,000 points and little memory. Which solution fits better, and why?',
    difficulty: 'Medium',
    answers: [
      'Prim, because it does not store all the pairs',
      'Prim, because it does not compute all the distances',
      'Kruskal, because it stores only the chosen edges',
      'Kruskal, because it stops after n - 1 edges',
    ],
    correct: 0,
    explanation:
      'Kruskal first builds a list of n(n - 1) / 2 edges, here about 50 million. Prim computes each distance when it needs it and keeps only a few arrays of size n. It still computes a distance for every pair.',
  },
  {
    question: 'You remove the line `best[0] = 0`. What does the function return?',
    difficulty: 'Medium',
    answers: ['The same total as before', 'Infinity', '0', 'The total plus one more edge'],
    correct: 1,
    explanation:
      'All values in `best` are now infinite. Point 0 is still picked first, but the code adds `best[0]`, which is infinity, to the total. Nothing added later can bring it back down.',
    solution: 'Prim',
  },
  {
    question: 'Why is it safe to take the cheapest edge that joins two groups, and never undo it?',
    difficulty: 'Hard',
    answers: [
      'The cheapest edges can never form a cycle',
      'Each point must keep its two cheapest edges',
      'It makes the path between any two points shortest',
      'Some cheapest tree always contains that edge',
    ],
    correct: 3,
    explanation:
      'Take a cheapest tree without this edge. Adding the edge makes a cycle, and the cycle has another edge between the same groups that costs the same or more. Swap the two, and the tree is no worse. Cheap edges can form a cycle, so the code still checks the roots.',
    solution: 'Kruskal',
  },
  {
    question: 'You compare `best[u] + cost` with `best[i]`, and store that sum in `best[i]`. What does `best` now hold?',
    difficulty: 'Hard',
    answers: [
      'The costs of the edges in the cheapest tree',
      'The costs of the edges in the most expensive tree',
      'The shortest path costs from point 0',
      'The total cost of the tree after each round',
    ],
    correct: 2,
    explanation:
      'Adding the cost so far turns Prim into Dijkstra. Dijkstra measures the whole path from the start. Prim measures only the last edge, the one that attaches the point. The two can choose different trees, so the total would be wrong.',
    solution: 'Prim',
  },
];
