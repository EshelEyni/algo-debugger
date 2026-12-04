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
import { validPalindrome } from './valid-palindrome';
import { twoSumII } from './two-sum-ii-input-array-is-sorted';
import { threeSum } from './3sum';
import { containerWithMostWater } from './container-with-most-water';
import { trappingRainWater } from './trapping-rain-water';
import { bestTimeToBuyAndSellStock } from './best-time-to-buy-and-sell-stock';
import { longestSubstringWithoutRepeatingCharacters } from './longest-substring-without-repeating-characters';
import { longestRepeatingCharacterReplacement } from './longest-repeating-character-replacement';
import { permutationInString } from './permutation-in-string';
import { minimumWindowSubstring } from './minimum-window-substring';
import { slidingWindowMaximum } from './sliding-window-maximum';
import { validParentheses } from './valid-parentheses';
import { minStack } from './min-stack';
import { evaluateReversePolishNotation } from './evaluate-reverse-polish-notation';
import { generateParentheses } from './generate-parentheses';
import { dailyTemperatures } from './daily-temperatures';
import { carFleet } from './car-fleet';
import { largestRectangleInHistogram } from './largest-rectangle-in-histogram';
import { binarySearch } from './binary-search';
import { searchA2DMatrix } from './search-a-2d-matrix';
import { kokoEatingBananas } from './koko-eating-bananas';
import { findMinimumInRotatedSortedArray } from './find-minimum-in-rotated-sorted-array';
import { searchInRotatedSortedArray } from './search-in-rotated-sorted-array';
import { timeBasedKeyValueStore } from './time-based-key-value-store';
import { medianOfTwoSortedArrays } from './median-of-two-sorted-arrays';
import { reverseLinkedList } from './reverse-linked-list';
import { mergeTwoSortedLists } from './merge-two-sorted-lists';
import { linkedListCycle } from './linked-list-cycle';
import { reorderList } from './reorder-list';
import { removeNthNodeFromEndOfList } from './remove-nth-node-from-end-of-list';
import { copyListWithRandomPointer } from './copy-list-with-random-pointer';
import { addTwoNumbers } from './add-two-numbers';
import { findTheDuplicateNumber } from './find-the-duplicate-number';
import { lruCache } from './lru-cache';
import { mergeKSortedLists } from './merge-k-sorted-lists';
import { reverseNodesInKGroup } from './reverse-nodes-in-k-group';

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
  validPalindrome,
  twoSumII,
  threeSum,
  containerWithMostWater,
  trappingRainWater,
  bestTimeToBuyAndSellStock,
  longestSubstringWithoutRepeatingCharacters,
  longestRepeatingCharacterReplacement,
  permutationInString,
  minimumWindowSubstring,
  slidingWindowMaximum,
  validParentheses,
  minStack,
  evaluateReversePolishNotation,
  generateParentheses,
  dailyTemperatures,
  carFleet,
  largestRectangleInHistogram,
  binarySearch,
  searchA2DMatrix,
  kokoEatingBananas,
  findMinimumInRotatedSortedArray,
  searchInRotatedSortedArray,
  timeBasedKeyValueStore,
  medianOfTwoSortedArrays,
  reverseLinkedList,
  mergeTwoSortedLists,
  linkedListCycle,
  reorderList,
  removeNthNodeFromEndOfList,
  copyListWithRandomPointer,
  addTwoNumbers,
  findTheDuplicateNumber,
  lruCache,
  mergeKSortedLists,
  reverseNodesInKGroup,
];

export function getProblem(id: string): Problem | undefined {
  return problems.find((p) => p.id === id);
}
