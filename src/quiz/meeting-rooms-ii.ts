import type { QuizQuestion } from '../types/quiz';

export const meetingRoomsIi: QuizQuestion[] = [
  {
    question: 'What does `rooms[r]` hold?',
    difficulty: 'Easy',
    answers: [
      'The number of meetings in room `r`',
      'The time when room `r` becomes free for a new meeting',
      'The start of the last meeting in room `r`',
      'The index of the last meeting in room `r`',
    ],
    correct: 1,
    explanation:
      'The code puts the end of a meeting in its room. A new meeting fits in room `r` if `rooms[r] <= start`. The number of rooms in the list is the answer.',
    solution: 'Room list',
  },
  {
    question: 'In plain words, what does the answer equal?',
    difficulty: 'Easy',
    answers: [
      'The number of pairs of meetings that overlap',
      'The number of meetings that overlap the longest one',
      'The number of meetings that do not fit in the first room',
      'The most meetings that run at the same moment',
    ],
    correct: 3,
    explanation:
      'Each meeting that runs at that moment needs its own room, so we need at least that many. The solutions show that this number is also enough. Pairs are different: 4 meetings at once make 6 pairs, but need only 4 rooms.',
  },
  {
    question: 'The starts and ends are sorted apart, so we lose which end belongs to which start. Why is this fine?',
    difficulty: 'Medium',
    answers: [
      'Any meeting that ends frees one room, no matter which',
      'The first start and the first end are always one meeting',
      'The sort keeps each start next to its own end',
      'Meetings that overlap always end in the order they start',
    ],
    correct: 0,
    explanation:
      'We only count how many rooms are in use. A start adds 1, and an end takes 1 away. It does not matter whose end it is. For `[0, 40]` and `[5, 10]`, the first end is 10, and it belongs to the second meeting.',
    solution: 'Starts and ends',
  },
  {
    question: 'How many rooms do `[[1, 4], [2, 3], [3, 5], [4, 6]]` need?',
    difficulty: 'Medium',
    answers: ['1', '3', '2', '4'],
    correct: 2,
    explanation:
      'At time 2, the first two meetings run. At 3, one ends and one starts. At 4, one ends and one starts again. So there are never more than 2 at once. If a room were not free at the end time itself, we would need 3.',
  },
  {
    question: 'What change makes the room list solution O(n log n)?',
    difficulty: 'Medium',
    answers: [
      'A binary search in `rooms` as it is now',
      'A hash map from each free time to its room',
      'A min-heap that gives the earliest free room',
      'A sort of the meetings by end, not by start',
    ],
    correct: 2,
    explanation:
      'The slow part is the scan through all rooms. We need only the room that is free first. If even that one is busy, all are busy. A heap gives it in O(1) and updates in O(log n). Binary search fails, because `rooms` is not sorted.',
    solution: 'Room list',
  },
  {
    question: 'The `while` loop reads `ends[e]` without checking that `e` is in range. Each meeting starts before it ends. Why is this safe?',
    difficulty: 'Hard',
    answers: [
      'The last end is later than every start, so the loop stops',
      'The outer loop stops when `e` reaches the end',
      'The list of ends is longer than the list of starts',
      'The loop stops when `rooms` goes down to 0',
    ],
    correct: 0,
    explanation:
      'The loop goes on only while `ends[e] <= starts[s]`. The largest end is later than every start. So the loop always stops there at the latest, and `e` never passes the last index.',
    solution: 'Starts and ends',
  },
  {
    question: 'The code takes the first free room that it finds. Could another choice of free room lead to fewer rooms?',
    difficulty: 'Hard',
    answers: [
      'No, there is never more than one free room at a time',
      'Yes, the room that became free last would be better',
      'Yes, the room that has been free the longest would be better',
      'No, every free room is equally good for later meetings',
    ],
    correct: 3,
    explanation:
      'Meetings come in order of start. So a room that is free now is also free for each later meeting, until someone takes it. When it became free makes no difference. A new room opens only when all rooms are busy, and then no choice can avoid it.',
    solution: 'Room list',
  },
];
