import type { QuizQuestion } from '../types/quiz';

export const reconstructItinerary: QuizQuestion[] = [
  {
    question: 'You have E tickets. How many airports are in the finished itinerary, counting repeats?',
    difficulty: 'Easy',
    answers: ['`E + 1`', '`E`', '`E - 1`', '`2E`'],
    correct: 0,
    explanation:
      'Each ticket adds one stop, and the start `JFK` is there before the first flight. The backtracking solution uses this number to know when it is done.',
  },
  {
    question: 'Why are the destinations of each airport stored in reverse order?',
    difficulty: 'Easy',
    answers: [
      'The final route has to be reversed too',
      'The largest one must be visited first',
      '`pop` then takes the smallest one first',
      'Sorting in reverse order takes less time',
    ],
    correct: 2,
    explanation:
      '`pop` removes the last item in O(1). With the smallest name at the end, the walk always takes the first airport in alphabetical order. The reverse of the route at the end has another reason.',
    solution: 'Hierholzer',
  },
  {
    question:
      'The tickets are `JFK → KUL`, `JFK → NRT` and `NRT → JFK`. You always fly to the smallest name and never go back. Where do you get stuck?',
    difficulty: 'Medium',
    answers: ['At `NRT`, after one flight', 'At `KUL`, after one flight', 'At `JFK`, after two flights', 'Nowhere: all tickets are used'],
    correct: 1,
    explanation:
      '`KUL` comes before `NRT`, so you go there first. No ticket leaves from `KUL`, but two tickets are left. This is why a plain greedy walk is not enough.',
  },
  {
    question: 'What is true when an airport moves from the stack to `route`?',
    difficulty: 'Medium',
    answers: [
      'All the tickets have been used',
      'It will not appear in the route again',
      'It is the last stop of the itinerary',
      'No unused ticket leaves from it any more',
    ],
    correct: 3,
    explanation:
      'The code moves the top airport only when its list of destinations is empty. Other airports lower in the stack may still have tickets. An airport can also be in the stack more than once, so it may appear again.',
    solution: 'Hierholzer',
  },
  {
    question: 'The time is O(E log E). Which part costs the most?',
    difficulty: 'Medium',
    answers: ['Walking over the tickets', 'Building the lists', 'Sorting the tickets', 'Reversing the route'],
    correct: 2,
    explanation:
      'The walk pushes and pops each stop once, so it is O(E). Building the lists and reversing are O(E) too. Only the sort needs O(E log E).',
    solution: 'Hierholzer',
  },
  {
    question: 'After it takes ticket `i`, the code saves `i + 1` for the current stop. What is this for?',
    difficulty: 'Hard',
    answers: [
      'After a dead end, the stop tries the next ticket',
      'After a dead end, the stop tries ticket `i` again',
      'The next stop starts its search at ticket `i + 1`',
      'The route skips the tickets with a smaller name',
    ],
    correct: 0,
    explanation:
      'If ticket `i` leads to a dead end, the code comes back to this stop. It then goes on from the saved place, so it does not take the same bad ticket again. The saved number also tells it which ticket to unmark. The next stop starts at 0, because any unused ticket may leave from it.',
    solution: 'Backtracking',
  },
  {
    question: 'The tickets are `JFK → KUL`, `JFK → NRT` and `NRT → JFK`. What does `route` hold just before it is reversed?',
    difficulty: 'Hard',
    answers: [
      '`["JFK", "NRT", "JFK", "KUL"]`',
      '`["JFK", "KUL", "NRT", "JFK"]`',
      '`["KUL", "NRT", "JFK", "JFK"]`',
      '`["KUL", "JFK", "NRT", "JFK"]`',
    ],
    correct: 3,
    explanation:
      'The walk goes to `KUL` first and gets stuck, so `KUL` enters `route` first. Then the walk goes on from `JFK` to `NRT` and back to `JFK`. These three leave the stack from the top: `JFK`, `NRT`, `JFK`. The dead end lands at the end of the trip, where it belongs.',
    solution: 'Hierholzer',
  },
];
