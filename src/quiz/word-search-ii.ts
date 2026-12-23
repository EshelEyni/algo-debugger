import type { QuizQuestion } from '../types/quiz';

export const wordSearchIi: QuizQuestion[] = [
  {
    question: 'Why is this solution slow when the list has many words?',
    difficulty: 'Easy',
    answers: [
      'It searches the whole board again for each word',
      'It sorts the list again after each found word',
      'It builds a new copy of the board for each word',
      'It compares each word with all the other words',
    ],
    correct: 0,
    explanation:
      'Words like `back` and `backend` begin the same way, but the code finds `back` twice. With 1,000 words it makes 1,000 separate searches. The trie lets all the words share one search.',
    solution: 'Search each word',
  },
  {
    question: 'The node where a word ends stores the word itself, not just a flag. What is the benefit?',
    difficulty: 'Easy',
    answers: [
      'The trie needs fewer nodes for the same words',
      'A found word can be added without rebuilding it',
      'The search can skip cells that were already used',
      'The search can start in the middle of a word',
    ],
    correct: 1,
    explanation:
      'When the search reaches such a node, `node.word` is ready to go into the result. With only a flag, the code would have to collect the letters along the path.',
    solution: 'Trie of words',
  },
  {
    question: 'The current letter is not a child of `parent`. Why may the search stop this path?',
    difficulty: 'Medium',
    answers: [
      'All the words with these letters were found already',
      'The path has become longer than the longest word',
      'The cell was already used earlier on the path',
      'No word in the list starts with these letters',
    ],
    correct: 3,
    explanation:
      'The path from the root spells the letters so far. If the next letter has no child there, no word continues this way. So no longer path from here can give a word.',
    solution: 'Trie of words',
  },
  {
    question: 'After a word is found, the code clears `node.word`. What happens without this step?',
    difficulty: 'Medium',
    answers: [
      'A word that is on the board once is never added',
      'The search goes around in a circle and never ends',
      'A word that is on the board twice is added twice',
      'Longer words that begin with this word are missed',
    ],
    correct: 2,
    explanation:
      'Two different paths can spell the same word. Both end at the same trie node. After the first one, `node.word` is empty, so the second path adds nothing.',
    solution: 'Trie of words',
  },
  {
    question: 'The list grows from 10 to 10,000 words, but the longest word stays the same. What happens to the worst-case bound of the board search?',
    difficulty: 'Medium',
    answers: [
      'It grows 1,000 times',
      'It stays the same',
      'It grows with the log of the list size',
      'It grows with the square of the list size',
    ],
    correct: 1,
    explanation:
      'The bound is O(m · n · 4^L), and it does not contain the number of words. Every path is walked once for all the words together. More words make the trie larger, so in practice fewer paths stop early.',
    solution: 'Trie of words',
  },
  {
    question: 'You add a `continue` right after a word is added to the result. Which words can be missed?',
    difficulty: 'Hard',
    answers: [
      'Longer words that begin with the found word',
      'Shorter words that begin the found word',
      'Words that start from a different cell',
      'Words that end with the same letters',
    ],
    correct: 0,
    explanation:
      'The search must go on after `back`, because `backend` uses the same path. With `continue`, the neighbors of the last cell are not pushed, and that path ends. Shorter words were already checked on the way.',
    solution: 'Trie of words',
  },
  {
    question: 'Follow-up: when a word is found, you also remove its last node if it has no children. How does this help?',
    difficulty: 'Hard',
    answers: [
      'Later paths stop earlier, because found words leave the trie',
      'The worst-case bound no longer depends on the word length',
      'The path no longer has to be checked for used cells',
      'Words that share this prefix are now found in one step',
    ],
    correct: 0,
    explanation:
      'Once a word is found, its branch has no more use. Without removal, each later path that spells the same letters walks the branch again. After it, the parent may have no children either and can go too. The worst-case bound does not change.',
    solution: 'Trie of words',
  },
];
