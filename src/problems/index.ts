import type { Problem } from '../types/trace';
import { containsDuplicate } from './contains-duplicate';
import { validAnagram } from './valid-anagram';
import { twoSum } from './two-sum';
import { groupAnagrams } from './group-anagrams';
import { topKFrequentElements } from './top-k-frequent-elements';
import { encodeAndDecodeStrings } from './encode-and-decode-strings';
import { productOfArrayExceptSelf } from './product-of-array-except-self';
import { validSudoku } from './valid-sudoku';
import { longestConsecutiveSequence } from './longest-consecutive-sequence';

/**
 * All problems in the app, in NeetCode 150 order.
 * To add one: create src/problems/<id>.ts, import it here, and add it to this list.
 */
export const problems: Problem[] = [
  containsDuplicate,
  validAnagram,
  twoSum,
  groupAnagrams,
  topKFrequentElements,
  encodeAndDecodeStrings,
  productOfArrayExceptSelf,
  validSudoku,
  longestConsecutiveSequence,
];

export function getProblem(id: string): Problem | undefined {
  return problems.find((p) => p.id === id);
}
