import type { QuizQuestion } from '../types/quiz';

export const mergeTwoSortedLists: QuizQuestion[] = [
  {
    question: 'Why does the code start with a dummy node?',
    difficulty: 'Easy',
    answers: [
      'The two lists must have the same length',
      'The merged list needs a node that marks its end',
      'The first node can then be added like all the others',
      'The answer must start with a node of value 0',
    ],
    correct: 2,
    explanation:
      'Without the dummy, the code would need a special case for the first node, because there is no `tail` yet. At the end, `dummy.next` skips the dummy and gives the real head.',
  },
  {
    question: 'Which fact about the input does this solution not use?',
    difficulty: 'Easy',
    answers: [
      'Both lists end with null',
      'Both lists can be empty',
      'Both lists can have the same values',
      'Both lists are already sorted',
    ],
    correct: 3,
    explanation:
      'It puts all the values in one array and sorts them again. That costs O((m + n) log(m + n)). The splice solution uses the order and needs only O(m + n).',
    solution: 'Collect and sort',
  },
  {
    question: 'After the loop, one line links the rest of the other list. Why is no second loop needed?',
    difficulty: 'Medium',
    answers: [
      'The rest is already sorted and linked together',
      'The rest was already linked to `tail` in the loop',
      'The rest holds only values that were already added',
      'The rest can never be longer than one node',
    ],
    correct: 0,
    explanation:
      'Every node that is left is at least as big as the last merged node. The nodes also still point to each other. So one new link adds them all.',
    solution: 'Splice',
  },
  {
    question: 'The merged list has m + n nodes. Why is the extra space only O(1)?',
    difficulty: 'Medium',
    answers: [
      'The code frees each old node after it copies the value',
      'The code moves links and makes only one new node',
      'The merged list replaces the longer of the two lists',
      'The dummy node holds all the values of both lists',
    ],
    correct: 1,
    explanation:
      'The nodes already exist in the input. The code changes only their `next` pointers. The one new node is the dummy. The collect and sort solution makes m + n new nodes and an array.',
    solution: 'Splice',
  },
  {
    question: 'You change `<=` to `<` in the comparison. What happens when both values are equal?',
    difficulty: 'Medium',
    answers: [
      'One of the two equal nodes is missing from the list',
      'The node from `list1` goes first, and the list is still sorted',
      'The node from `list2` goes first, and the list is still sorted',
      'The loop never ends, because no list moves forward',
    ],
    correct: 2,
    explanation:
      'If the values are equal, `<` is false, so the `else` part takes the node from `list2`. The values in the answer are the same. Only the order of the equal nodes changes.',
    solution: 'Splice',
  },
  {
    question: 'You forget the line `tail = tail.next`. What does the code return for 1 → 2 → 4 and 1 → 3 → 5?',
    difficulty: 'Hard',
    answers: ['1 → 1 → 2 → 3 → 4', 'Only 5', '1 → 2 → 4', 'Only 1'],
    correct: 1,
    explanation:
      '`tail` stays on the dummy, so each round overwrites `dummy.next`. `list1` runs out after the 4. The last line then links the rest of `list2`, which is only the 5.',
    solution: 'Splice',
  },
  {
    question: 'Follow-up: there are k sorted lists with n nodes each. You merge them into the answer one after the other. What is the total time?',
    difficulty: 'Hard',
    answers: ['O(k² · n)', 'O(k · n)', 'O(k · n · log k)', 'O(k · n²)'],
    correct: 0,
    explanation:
      'The answer grows, and each merge can walk over all of it again: 2n + 3n + … + kn steps. That is about k² · n / 2. Merging the lists in pairs is better: O(k · n · log k).',
    solution: 'Splice',
  },
];
