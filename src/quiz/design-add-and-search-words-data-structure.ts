import type { QuizQuestion } from '../types/quiz';

export const designAddAndSearchWordsDataStructure: QuizQuestion[] = [
  {
    question: 'The search reaches a `.` in the pattern. What does it push onto the stack?',
    difficulty: 'Easy',
    answers: [
      'Only the first child of the current node',
      'Every child of the current node',
      'The current node again, with the same `k`',
      'Every node below the current node',
    ],
    correct: 1,
    explanation:
      'A dot stands for exactly one letter, and it can be any letter. So each child is a possible next step, with `k + 1`. Nodes further down would skip letters.',
    solution: 'Trie',
  },
  {
    question: 'A stack item is `[node, k]`. What does `k` tell the search?',
    difficulty: 'Easy',
    answers: [
      'How many dots of the pattern are matched',
      'How many children the node has',
      'How many letters of the pattern are matched',
      'How many words end at the node',
    ],
    correct: 2,
    explanation:
      'The node was reached by matching the first `k` letters. So the next one to look at is the letter at index `k`. When `k` equals the length of the pattern, everything is matched.',
    solution: 'Trie',
  },
  {
    question: 'At the end of the pattern, the code uses `node.end` and not just `true`. Which search shows why, if only `bad` is stored?',
    difficulty: 'Medium',
    answers: ['`search("b..")`', '`search(".ad")`', '`search("x..")`', '`search("b.")`'],
    correct: 3,
    explanation:
      'The pattern `b.` leads to the node for `ba`, which exists. But no word ends there, so the answer must be false. The patterns `b..` and `.ad` reach the end of `bad`. The pattern `x..` never reaches the end of the pattern.',
    solution: 'Trie',
  },
  {
    question: 'You delete the length check. Only `ba` is stored. What does `search("bad")` return?',
    difficulty: 'Medium',
    answers: [
      '`true`, because both letters of `ba` match',
      '`false`, because the `d` is never matched',
      '`false`, because the pattern has no dot',
      '`true`, because `bad` was added earlier',
    ],
    correct: 0,
    explanation:
      'The loop stops at the end of the stored word. Both of its letters match, so `k` equals the length of `ba`, and the code reports a match. It never looks at the `d`. The length check prevents this.',
    solution: 'List of words',
  },
  {
    question: 'You want to skip most words but keep simple lists. You group the words in a map. Which key works for every pattern?',
    difficulty: 'Medium',
    answers: ['The first letter of the word', 'The length of the word', 'The last letter of the word', 'The sorted letters of the word'],
    correct: 1,
    explanation:
      'A dot always stands for one letter, so a match always has the same length as the pattern. The first or last letter of the pattern may be a dot. Then you do not know which group to open.',
    solution: 'List of words',
  },
  {
    question: 'The loop stops when `found` is true. What can go wrong if it runs until the stack is empty?',
    difficulty: 'Hard',
    answers: [
      'A later item can add a new word to the trie',
      'The same item is popped again and again',
      'A later item can set `found` back to false',
      'The search can match a word that is too short',
    ],
    correct: 2,
    explanation:
      'Each item that reaches the end of the pattern overwrites `found` with its own `node.end`. Store `cbd` and `ab`, and search `.b`. The word `ab` matches first. Then the item for `cb` sets `found` to false, because no word ends there.',
    solution: 'Trie',
  },
  {
    question: 'The trie holds every 3-letter word that has no `z`. Which search visits the most nodes?',
    difficulty: 'Hard',
    answers: ['`search(".z.")`', '`search("z..")`', '`search("z.z")`', '`search("..z")`'],
    correct: 3,
    explanation:
      'None of these patterns matches, so each search runs to its end. Two dots at the start reach all 25 · 25 nodes at depth 2 before the z fails. An early z stops the search at once. So early dots cost the most.',
    solution: 'Trie',
  },
];
