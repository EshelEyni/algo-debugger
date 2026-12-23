import type { QuizQuestion } from '../types/quiz';

export const cheapestFlightsWithinKStops: QuizQuestion[] = [
  {
    question: 'With `k = 2`, how many flights can a route have at most?',
    difficulty: 'Easy',
    answers: ['`3`', '`2`', '`4`', '`1`'],
    correct: 0,
    explanation:
      'Stops are the cities between the start and the end. Two stops split the route into 3 flights. This is why both loops go up to `k + 1`.',
  },
  {
    question: 'What does `prices[x]` hold after round r?',
    difficulty: 'Easy',
    answers: [
      'The cheapest price to `x` with exactly r flights',
      'The cheapest price to `x` with any number of flights',
      'The cheapest price to `x` with at most r flights',
      'The price of the cheapest single flight into `x`',
    ],
    correct: 2,
    explanation:
      'Each round lets every route grow by one flight. Old prices are copied, so shorter routes stay in the race. That makes it "at most r", not "exactly r".',
    solution: 'Bellman-Ford',
  },
  {
    question:
      'You update `prices` in place, without a copy. What do `n = 4`, `flights = [[0, 1, 100], [1, 2, 100], [2, 3, 100], [0, 3, 500]]`, `src = 0`, `dst = 3`, `k = 1` give?',
    difficulty: 'Medium',
    answers: ['`500`', '`300`', '`200`', '`-1`'],
    correct: 1,
    explanation:
      'In the first round, city 1 gets 100. The next flight already uses this new price, so city 2 gets 200, and then city 3 gets 300. That route has 3 flights, but only 2 are allowed. The copy stops this chain, and the right answer is 500.',
    solution: 'Bellman-Ford',
  },
  {
    question: 'The code drops a pair if its price is not below the best known one for that city. Why is that safe?',
    difficulty: 'Medium',
    answers: [
      'The known route always goes on to the destination city',
      'A city can be on the cheapest route only one time',
      'A dropped pair is always tried again on the next level',
      'The known route has no more flights and is not more expensive',
    ],
    correct: 3,
    explanation:
      'The levels go up by one flight at a time. So the best price was found with the same number of flights or fewer. Anything the new pair can reach, the old one can reach as cheaply and in time.',
    solution: 'BFS by stops',
  },
  {
    question:
      'There are n cities, and all prices are positive. What is the smallest `k` at which the limit can never rule out the cheapest route?',
    difficulty: 'Medium',
    answers: ['`n - 1`', '`n`', '`n - 2`', '`n / 2`'],
    correct: 2,
    explanation:
      'With positive prices, the cheapest route never visits a city twice. It passes at most all n cities. Take away the start and the end, and n - 2 stops are left.',
  },
  {
    question: 'Why is plain Dijkstra, which makes each city final at its cheapest price, wrong here?',
    difficulty: 'Hard',
    answers: [
      'The cheapest way to a city may use too many flights',
      'The heap cannot order two routes with the same price',
      'The cheapest price to a city may be found last',
      'The limit on stops makes some of the prices negative',
    ],
    correct: 0,
    explanation:
      'Say city B costs 100 with 3 flights or 200 with 1 flight. Dijkstra keeps only the 100. If one more flight is needed and the limit is 2, only the 200 route works. So the number of flights must be part of the state.',
  },
  {
    question: 'Each queue entry holds its own price. Why does the code not read `best[city]` when it takes the city out?',
    difficulty: 'Hard',
    answers: [
      '`best[city]` is still infinite when the city leaves the queue',
      '`best[city]` holds only the price of the last flight to it',
      '`best[city]` may be higher than the price in the queue entry',
      '`best[city]` may already include a route with one more flight',
    ],
    correct: 3,
    explanation:
      'While a level runs, another city can lower `best[city]` with a route that has one more flight. Going on from that lower price would add yet another flight and could break the limit. The price in the entry belongs to the right number of flights.',
    solution: 'BFS by stops',
  },
];
