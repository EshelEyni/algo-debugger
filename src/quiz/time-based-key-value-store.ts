import type { QuizQuestion } from '../types/quiz';

export const timeBasedKeyValueStore: QuizQuestion[] = [
  {
    question: 'What does `store` hold?',
    difficulty: 'Easy',
    answers: [
      'Each value → a list of its keys and timestamps',
      'Each key → only its latest value',
      'Each key → a list of its timestamps and values',
      'Each timestamp → the key and value set then',
    ],
    correct: 2,
    explanation:
      '`get` starts with the key, so the key leads to its list. The old values must stay, because `get` can ask about any earlier time.',
  },
  {
    question: '`get` asks for a key that was never set. What does it return?',
    difficulty: 'Easy',
    answers: [
      'An error, because the key has no list',
      'An empty string, because there is no pair to check',
      '`null`, because the key is not in the map',
      'The value that was set last for any key',
    ],
    correct: 1,
    explanation:
      'The code uses an empty list for a missing key. The loop does not run, so `res` keeps its first value, `""`. The same value comes back if all timestamps are too late.',
  },
  {
    question: 'The code never sorts a list. Why is each list sorted by time?',
    difficulty: 'Medium',
    answers: [
      'Each `get` leaves the list in sorted order',
      'Each `set` has a later timestamp than the one before',
      'The map keeps everything in it sorted',
      'Each `set` puts the pair at its sorted place',
    ],
    correct: 1,
    explanation:
      'The problem promises that the timestamps only go up. So adding at the end keeps the list sorted, and `set` stays O(1). A map does not sort the lists inside it.',
    solution: 'Binary search',
  },
  {
    question: 'You stop the loop in `get` at the first timestamp after `time`. What changes?',
    difficulty: 'Medium',
    answers: [
      'The result is the same, and the worst case is O(log n)',
      'The result can be a value that is too old',
      'The result is the same, and the worst case is still O(n)',
      'The result can be a value that is set too late',
    ],
    correct: 2,
    explanation:
      'All later pairs have later timestamps, so none of them can match. The early stop saves some work. But if `time` is after every timestamp, the loop still reads the whole list.',
    solution: 'Linear scan',
  },
  {
    question: 'The pair at `m` is at or before `time`. Why does the code save its value and then look to the right?',
    difficulty: 'Medium',
    answers: [
      'The pair at `m` may turn out to be too late',
      'An earlier pair may be closer to `time`',
      'The right half always holds an exact match',
      'A later pair may also be at or before `time`',
    ],
    correct: 3,
    explanation:
      '`get` wants the most recent value that is not after `time`. Pairs on the right are more recent. If none of them fits, the saved value is the answer.',
    solution: 'Binary search',
  },
  {
    question: 'You remove `res`. After the loop ends, where is the pair that `get` needs?',
    difficulty: 'Hard',
    answers: [
      'At index `r`, if `r` is not -1',
      'At index `l`, if `l` is in the list',
      'At index `m` from the last step',
      'At index `r + 1`, if it is in the list',
    ],
    correct: 0,
    explanation:
      'At the end, every pair right of `r` is too late, and every pair up to `r` is at or before `time`. For timestamps 5, 10, 15 and time 12, the loop ends with `l = 2` and `r = 1`. Index 1 is timestamp 10. If `r` is -1, no pair fits.',
    solution: 'Binary search',
  },
  {
    question: 'Follow-up: timestamps may arrive in any order. Which change keeps `get` at O(log n)?',
    difficulty: 'Hard',
    answers: [
      '`store` keeps only the latest pair for each key',
      '`get` sorts the list first, and then searches it',
      '`set` inserts each pair at its sorted place in the list',
      '`set` still adds at the end, and `get` stays the same',
    ],
    correct: 2,
    explanation:
      'The search needs a sorted list. `set` can find the place in O(log n), but moving the later pairs costs up to O(n). Sorting inside `get` gives right results, but then `get` is no longer O(log n).',
    solution: 'Binary search',
  },
];
