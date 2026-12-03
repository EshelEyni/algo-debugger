import type { Problem } from '../types/trace';
import { containsDuplicate } from './contains-duplicate';
import { validAnagram } from './valid-anagram';
import { twoSum } from './two-sum';
import { groupAnagrams } from './group-anagrams';

/**
 * All problems in the app, in NeetCode 150 order.
 * To add one: create src/problems/<id>.ts, import it here, and add it to this list.
 */
export const problems: Problem[] = [
  containsDuplicate,
  validAnagram,
  twoSum,
  groupAnagrams,
];

export function getProblem(id: string): Problem | undefined {
  return problems.find((p) => p.id === id);
}
