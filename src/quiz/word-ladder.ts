import type { QuizQuestion } from '../types/quiz';

export const wordLadder: QuizQuestion[] = [
  {
    question: 'Why can the code return 0 at once when `endWord` (`end_word`) is not in the list?',
    difficulty: 'Easy',
    answers: [
      'Each word can be used only once in a ladder',
      'The search would never end without that word',
      'Each word after the first must be in the list',
      'The first word must be in the list as well',
    ],
    correct: 2,
    explanation:
      'The ladder ends with the end word, and it comes after the first word. So it must be in the list, or no ladder is valid. The search would also give 0 in the end, but only after all the work.',
  },
  {
    question: 'What do the words in one bucket have in common?',
    difficulty: 'Easy',
    answers: [
      'They match everywhere except at the `*`',
      'They contain the same letters in any order',
      'They are equally far from the first word',
      'They all start with the same letter',
    ],
    correct: 0,
    explanation:
      'The bucket `*at` holds words like `cat` and `bat`. Any two different words in it differ in just that one letter. So each word in the bucket is one step from all the others.',
    solution: 'Wildcard patterns',
  },
  {
    question: 'Why do both solutions use BFS and not DFS?',
    difficulty: 'Medium',
    answers: [
      'BFS uses less memory than DFS on every graph',
      'DFS cannot handle a graph that has cycles',
      'DFS may miss a ladder even when there is one',
      'BFS reaches the end word first by a shortest ladder',
    ],
    correct: 3,
    explanation:
      'BFS visits all the words that are one change away, then all that are two changes away, and so on. So the first time it meets the end word, no shorter ladder exists. DFS can find a ladder too, but it may find a long one first.',
  },
  {
    question: 'The first solution takes O(N² · L) and the second O(N · L²). When is the first one the better choice?',
    difficulty: 'Medium',
    answers: [
      'With many very short words',
      'With a few very long words',
      'With many words of equal length',
      'With no ladder to the end word',
    ],
    correct: 1,
    explanation:
      'Divide both by N · L. What is left is N against L. So comparing every pair wins only when there are fewer words than letters per word. In practice there are many short words, so the patterns win.',
  },
  {
    question: 'The time is O(N · L²). Each word has L patterns, so where does the second L come from?',
    difficulty: 'Medium',
    answers: [
      'Building just one pattern copies about L letters',
      'Each bucket holds about L different words',
      'Each word is taken from the queue L times',
      'The search goes through about L levels',
    ],
    correct: 0,
    explanation:
      'A pattern is a new string made of the parts before and after the `*`. Copying them costs O(L). With L patterns per word and N words, that gives N · L · L.',
    solution: 'Wildcard patterns',
  },
  {
    question: 'After a word has gone through a bucket, you empty that bucket. Why is the result still right?',
    difficulty: 'Hard',
    answers: [
      'No other word has the same pattern',
      'Its words are farther away than the end word',
      'All the words in it are already in `seen`',
      'Each word belongs to one bucket only',
    ],
    correct: 2,
    explanation:
      'Going through a bucket marks each of its words as seen and puts the new ones in the next level. A later visit to the same bucket can add nothing. Emptying it only saves time, because no bucket is read twice.',
    solution: 'Wildcard patterns',
  },
  {
    question: 'Follow-up: you search from both ends at the same time. Why is this usually faster?',
    difficulty: 'Hard',
    answers: [
      'Each side can skip the check for seen words',
      'Each side goes only about half as deep into the graph',
      'Each side needs to look at only half the letters',
      'Each side visits the words in sorted order',
    ],
    correct: 1,
    explanation:
      'The number of words often grows fast with each level. Two searches of depth 3 can touch far fewer words than one search of depth 6. The worst case stays the same, because both sides may still visit all the words.',
  },
];
