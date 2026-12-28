import type { QuizQuestion } from '../types/quiz';

export const implementTriePrefixTree: QuizQuestion[] = [
  {
    question: 'Only `dog` was inserted. Why does `search("do")` return false?',
    difficulty: 'Easy',
    answers: [
      'The node for `do` does not exist in the trie',
      'The node for `do` has more than one child',
      'The node for `do` is not marked as the end of a word',
      'The node for `do` is marked as a prefix only once',
    ],
    correct: 2,
    explanation:
      'The path d, o exists, because `dog` uses it. But no word ends at the o, so `end` is false. `startsWith("do")` returns true, because it does not look at `end`.',
    solution: 'Trie',
  },
  {
    question: 'You insert `car` and `cat` into an empty trie. How many nodes does it have, not counting the root?',
    difficulty: 'Easy',
    answers: ['4', '6', '3', '5'],
    correct: 0,
    explanation:
      'The words share the nodes for c and a. Then there is one node for r and one for t. That makes 4. Storing all six letters separately is what the list of words does.',
    solution: 'Trie',
  },
  {
    question: 'The trie holds a million words. What does the time of `startsWith(prefix)` depend on?',
    difficulty: 'Medium',
    answers: [
      'The number of words stored',
      'The length of the prefix',
      'The length of the longest word',
      'The number of words with this prefix',
    ],
    correct: 1,
    explanation:
      'The code takes one step per letter of the prefix and then stops. It does not visit the words below. The list of words has to compare the prefix with up to a million words.',
    solution: 'Trie',
  },
  {
    question: 'You replace the array with a hash set of words. Which problem stays?',
    difficulty: 'Medium',
    answers: [
      '`search` still has to go through the words',
      '`insert` now has to sort the words',
      'The set cannot tell `do` from `dog`',
      '`startsWith` still has to go through the words',
    ],
    correct: 3,
    explanation:
      'A set finds an exact word fast, so `search` becomes O(L). But the hash of a prefix says nothing about the hash of a longer word. So `startsWith` still checks word by word.',
    solution: 'List of words',
  },
  {
    question: 'You replace the map in each node with an array of 26 children. What is the main cost?',
    difficulty: 'Medium',
    answers: [
      'Each step has to go through all 26 places of the node',
      'Each word has to be padded to a length of 26 letters',
      'Each node reserves 26 places, even if most stay empty',
      'Each insert has to sort the children of the node',
    ],
    correct: 2,
    explanation:
      'The letter gives the index directly, so a step is still O(1) and often faster. But a node with one child wastes 25 places. The array also works only for a small, fixed alphabet.',
    solution: 'Trie',
  },
  {
    question: 'Only `car` was inserted. In the loop of `search`, you replace `return false` with `break`. Which call now gives a wrong answer?',
    difficulty: 'Hard',
    answers: ['`search("ca")`', '`search("dog")`', '`search("car")`', '`search("cart")`'],
    correct: 3,
    explanation:
      'The walk stops at the missing t, so `node` is still the node of `car`. Its `end` is true, and the call returns true. For `dog` the walk stops at the root, whose `end` is false, so the answer is right by luck.',
    solution: 'Trie',
  },
  {
    question: 'Follow-up: you add `delete(word)`. How do you do it without harming the other words?',
    difficulty: 'Hard',
    answers: [
      'Clear `end`, then remove nodes at the bottom that no word uses',
      'Clear `end` for each node on the path of the word',
      'Remove each node on the path of the word, from the root down',
      'Remove the last node of the word together with all its children',
    ],
    correct: 0,
    explanation:
      'The word may share nodes with others. After `end` is cleared, go back up and remove a node only if it has no children and its own `end` is false. If `car` and `cart` are stored, deleting `car` removes no node at all.',
    solution: 'Trie',
  },
];
