import type { Problem } from '../types/trace';

/*
 * Contains Duplicate (NeetCode 150 · Arrays & Hashing)
 *
 * Line numbers used by the steps below:
 *  10  bool hasDuplicate(int *nums, int numsSize) {
 *  11      qsort(nums, numsSize, sizeof(int), cmp);
 *  12      for (int i = 1; i < numsSize; i++) {
 *  13          if (nums[i] == nums[i - 1]) {
 *  14              return true;
 *  15          }
 *  16      }
 *  17      return false;
 *  18  }
 */

const code = `#include <stdbool.h>
#include <stdlib.h>

static int cmp(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y);
}

bool hasDuplicate(int *nums, int numsSize) {
    qsort(nums, numsSize, sizeof(int), cmp);
    for (int i = 1; i < numsSize; i++) {
        if (nums[i] == nums[i - 1]) {
            return true;
        }
    }
    return false;
}`;

export const containsDuplicate: Problem = {
  id: 'contains-duplicate',
  title: 'Contains Duplicate',
  difficulty: 'Easy',
  category: 'Arrays & Hashing',
  url: 'https://neetcode.io/problems/duplicate-integer',
  description:
    'Given an integer array nums, return true if any value appears more than once in the array, otherwise return false.',
  approach:
    'C has no built-in set. So we sort the array first. After sorting, equal values sit next to each other. ' +
    'Then one pass compares each value with the one before it. If any pair is equal, the array has a duplicate.',
  complexity: { time: 'O(n log n)', space: 'O(1) extra (sorts in place)' },
  code,
  functionName: 'hasDuplicate',
  watch: ['nums[i]', 'nums[i - 1]', 'nums[i] == nums[i - 1]'],
  iterationColumns: ['i', 'nums[i - 1]', 'nums[i]', 'nums[i] == nums[i - 1]'],
  cases: [
    // ───────────────────────────── Example 1 ─────────────────────────────
    {
      name: 'Example 1',
      input: 'nums = [1, 2, 3, 3]',
      expected: true,
      steps: [
        {
          line: 10,
          vars: { nums: [1, 2, 3, 3], numsSize: 4 },
          note: 'Call hasDuplicate with nums = [1, 2, 3, 3] and numsSize = 4.',
          visual: { arrays: [{ id: 'nums', label: 'nums', values: [1, 2, 3, 3], ids: [0, 1, 2, 3] }] },
        },
        {
          line: 11,
          vars: { nums: [1, 2, 3, 3], numsSize: 4 },
          note: 'Sort nums with qsort. After sorting, equal values sit next to each other.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                ids: [0, 1, 2, 3],
                cells: [
                  { index: 0, state: 'active' },
                  { index: 1, state: 'active' },
                  { index: 2, state: 'active' },
                  { index: 3, state: 'active' },
                ],
              },
            ],
            message: { text: 'Sorting…', tone: 'info' },
          },
        },
        {
          line: 12,
          vars: { nums: [1, 2, 3, 3], numsSize: 4 },
          note: 'qsort is done: nums = [1, 2, 3, 3]. It was already sorted, so nothing moved.',
          visual: {
            arrays: [{ id: 'nums', label: 'nums', values: [1, 2, 3, 3], ids: [0, 1, 2, 3] }],
            message: { text: 'Sorted', tone: 'info' },
          },
        },
        {
          line: 12,
          iteration: 1,
          vars: { nums: [1, 2, 3, 3], numsSize: 4, i: 1 },
          note: 'The loop starts with i = 1. Check i < numsSize: 1 < 4 is true, so enter the loop.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                ids: [0, 1, 2, 3],
                pointers: [
                  { name: 'i - 1', index: 0, color: 'purple' },
                  { name: 'i', index: 1, color: 'blue' },
                ],
              },
            ],
          },
        },
        {
          line: 13,
          iteration: 1,
          vars: { nums: [1, 2, 3, 3], numsSize: 4, i: 1 },
          note: 'Compare nums[1] = 2 with nums[0] = 1. They are not equal.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                ids: [0, 1, 2, 3],
                pointers: [
                  { name: 'i - 1', index: 0, color: 'purple' },
                  { name: 'i', index: 1, color: 'blue' },
                ],
                cells: [
                  { index: 0, state: 'compare' },
                  { index: 1, state: 'compare' },
                ],
                lifted: [0, 1],
              },
            ],
          },
        },
        {
          line: 12,
          iteration: 2,
          vars: { nums: [1, 2, 3, 3], numsSize: 4, i: 2 },
          note: 'i++ makes i = 2. Check 2 < 4: true, so keep looping.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                ids: [0, 1, 2, 3],
                pointers: [
                  { name: 'i - 1', index: 1, color: 'purple' },
                  { name: 'i', index: 2, color: 'blue' },
                ],
                cells: [{ index: 0, state: 'done' }],
              },
            ],
          },
        },
        {
          line: 13,
          iteration: 2,
          vars: { nums: [1, 2, 3, 3], numsSize: 4, i: 2 },
          note: 'Compare nums[2] = 3 with nums[1] = 2. They are not equal.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                ids: [0, 1, 2, 3],
                pointers: [
                  { name: 'i - 1', index: 1, color: 'purple' },
                  { name: 'i', index: 2, color: 'blue' },
                ],
                cells: [
                  { index: 0, state: 'done' },
                  { index: 1, state: 'compare' },
                  { index: 2, state: 'compare' },
                ],
                lifted: [1, 2],
              },
            ],
          },
        },
        {
          line: 12,
          iteration: 3,
          vars: { nums: [1, 2, 3, 3], numsSize: 4, i: 3 },
          note: 'i++ makes i = 3. Check 3 < 4: true, so keep looping.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                ids: [0, 1, 2, 3],
                pointers: [
                  { name: 'i - 1', index: 2, color: 'purple' },
                  { name: 'i', index: 3, color: 'blue' },
                ],
                cells: [
                  { index: 0, state: 'done' },
                  { index: 1, state: 'done' },
                ],
              },
            ],
          },
        },
        {
          line: 13,
          iteration: 3,
          vars: { nums: [1, 2, 3, 3], numsSize: 4, i: 3 },
          note: 'Compare nums[3] = 3 with nums[2] = 3. They are equal!',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                ids: [0, 1, 2, 3],
                pointers: [
                  { name: 'i - 1', index: 2, color: 'purple' },
                  { name: 'i', index: 3, color: 'blue' },
                ],
                cells: [
                  { index: 0, state: 'done' },
                  { index: 1, state: 'done' },
                  { index: 2, state: 'compare' },
                  { index: 3, state: 'compare' },
                ],
                lifted: [2, 3],
              },
            ],
          },
        },
        {
          line: 14,
          iteration: 3,
          vars: { nums: [1, 2, 3, 3], numsSize: 4, i: 3 },
          note: 'nums[3] == nums[2], so the value 3 appears twice. Return true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                ids: [0, 1, 2, 3],
                pointers: [
                  { name: 'i - 1', index: 2, color: 'purple' },
                  { name: 'i', index: 3, color: 'blue' },
                ],
                cells: [
                  { index: 0, state: 'done' },
                  { index: 1, state: 'done' },
                  { index: 2, state: 'match' },
                  { index: 3, state: 'match' },
                ],
                lifted: [2, 3],
              },
            ],
            message: { text: 'Duplicate found: 3', tone: 'success' },
          },
        },
        {
          line: 18,
          vars: { nums: [1, 2, 3, 3], numsSize: 4 },
          note: 'hasDuplicate returns true.',
          returned: true,
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                ids: [0, 1, 2, 3],
                cells: [
                  { index: 0, state: 'done' },
                  { index: 1, state: 'done' },
                  { index: 2, state: 'match' },
                  { index: 3, state: 'match' },
                ],
              },
            ],
            message: { text: 'Returned true', tone: 'success' },
          },
        },
      ],
    },

    // ───────────────────────────── Example 2 ─────────────────────────────
    {
      name: 'Example 2',
      input: 'nums = [1, 2, 3, 4]',
      expected: false,
      steps: [
        {
          line: 10,
          vars: { nums: [1, 2, 3, 4], numsSize: 4 },
          note: 'Call hasDuplicate with nums = [1, 2, 3, 4] and numsSize = 4.',
          visual: { arrays: [{ id: 'nums', label: 'nums', values: [1, 2, 3, 4], ids: [0, 1, 2, 3] }] },
        },
        {
          line: 11,
          vars: { nums: [1, 2, 3, 4], numsSize: 4 },
          note: 'Sort nums with qsort. After sorting, equal values sit next to each other.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                ids: [0, 1, 2, 3],
                cells: [
                  { index: 0, state: 'active' },
                  { index: 1, state: 'active' },
                  { index: 2, state: 'active' },
                  { index: 3, state: 'active' },
                ],
              },
            ],
            message: { text: 'Sorting…', tone: 'info' },
          },
        },
        {
          line: 12,
          vars: { nums: [1, 2, 3, 4], numsSize: 4 },
          note: 'qsort is done: nums = [1, 2, 3, 4]. It was already sorted, so nothing moved.',
          visual: {
            arrays: [{ id: 'nums', label: 'nums', values: [1, 2, 3, 4], ids: [0, 1, 2, 3] }],
            message: { text: 'Sorted', tone: 'info' },
          },
        },
        {
          line: 12,
          iteration: 1,
          vars: { nums: [1, 2, 3, 4], numsSize: 4, i: 1 },
          note: 'The loop starts with i = 1. Check i < numsSize: 1 < 4 is true, so enter the loop.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                ids: [0, 1, 2, 3],
                pointers: [
                  { name: 'i - 1', index: 0, color: 'purple' },
                  { name: 'i', index: 1, color: 'blue' },
                ],
              },
            ],
          },
        },
        {
          line: 13,
          iteration: 1,
          vars: { nums: [1, 2, 3, 4], numsSize: 4, i: 1 },
          note: 'Compare nums[1] = 2 with nums[0] = 1. They are not equal.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                ids: [0, 1, 2, 3],
                pointers: [
                  { name: 'i - 1', index: 0, color: 'purple' },
                  { name: 'i', index: 1, color: 'blue' },
                ],
                cells: [
                  { index: 0, state: 'compare' },
                  { index: 1, state: 'compare' },
                ],
                lifted: [0, 1],
              },
            ],
          },
        },
        {
          line: 12,
          iteration: 2,
          vars: { nums: [1, 2, 3, 4], numsSize: 4, i: 2 },
          note: 'i++ makes i = 2. Check 2 < 4: true, so keep looping.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                ids: [0, 1, 2, 3],
                pointers: [
                  { name: 'i - 1', index: 1, color: 'purple' },
                  { name: 'i', index: 2, color: 'blue' },
                ],
                cells: [{ index: 0, state: 'done' }],
              },
            ],
          },
        },
        {
          line: 13,
          iteration: 2,
          vars: { nums: [1, 2, 3, 4], numsSize: 4, i: 2 },
          note: 'Compare nums[2] = 3 with nums[1] = 2. They are not equal.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                ids: [0, 1, 2, 3],
                pointers: [
                  { name: 'i - 1', index: 1, color: 'purple' },
                  { name: 'i', index: 2, color: 'blue' },
                ],
                cells: [
                  { index: 0, state: 'done' },
                  { index: 1, state: 'compare' },
                  { index: 2, state: 'compare' },
                ],
                lifted: [1, 2],
              },
            ],
          },
        },
        {
          line: 12,
          iteration: 3,
          vars: { nums: [1, 2, 3, 4], numsSize: 4, i: 3 },
          note: 'i++ makes i = 3. Check 3 < 4: true, so keep looping.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                ids: [0, 1, 2, 3],
                pointers: [
                  { name: 'i - 1', index: 2, color: 'purple' },
                  { name: 'i', index: 3, color: 'blue' },
                ],
                cells: [
                  { index: 0, state: 'done' },
                  { index: 1, state: 'done' },
                ],
              },
            ],
          },
        },
        {
          line: 13,
          iteration: 3,
          vars: { nums: [1, 2, 3, 4], numsSize: 4, i: 3 },
          note: 'Compare nums[3] = 4 with nums[2] = 3. They are not equal.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                ids: [0, 1, 2, 3],
                pointers: [
                  { name: 'i - 1', index: 2, color: 'purple' },
                  { name: 'i', index: 3, color: 'blue' },
                ],
                cells: [
                  { index: 0, state: 'done' },
                  { index: 1, state: 'done' },
                  { index: 2, state: 'compare' },
                  { index: 3, state: 'compare' },
                ],
                lifted: [2, 3],
              },
            ],
          },
        },
        {
          line: 12,
          vars: { nums: [1, 2, 3, 4], numsSize: 4, i: 4 },
          note: 'i++ makes i = 4. Check 4 < 4: false, so the loop ends.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                ids: [0, 1, 2, 3],
                pointers: [
                  { name: 'i - 1', index: 3, color: 'purple' },
                  { name: 'i', index: 4, color: 'blue' },
                ],
                cells: [
                  { index: 0, state: 'done' },
                  { index: 1, state: 'done' },
                  { index: 2, state: 'done' },
                  { index: 3, state: 'done' },
                ],
              },
            ],
            message: { text: 'Loop finished', tone: 'info' },
          },
        },
        {
          line: 17,
          vars: { nums: [1, 2, 3, 4], numsSize: 4 },
          note: 'No two neighbors were equal, so every value is unique. Return false.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                ids: [0, 1, 2, 3],
                cells: [
                  { index: 0, state: 'done' },
                  { index: 1, state: 'done' },
                  { index: 2, state: 'done' },
                  { index: 3, state: 'done' },
                ],
              },
            ],
            message: { text: 'No duplicates', tone: 'info' },
          },
        },
        {
          line: 18,
          vars: { nums: [1, 2, 3, 4], numsSize: 4 },
          note: 'hasDuplicate returns false.',
          returned: false,
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                ids: [0, 1, 2, 3],
                cells: [
                  { index: 0, state: 'done' },
                  { index: 1, state: 'done' },
                  { index: 2, state: 'done' },
                  { index: 3, state: 'done' },
                ],
              },
            ],
            message: { text: 'Returned false', tone: 'info' },
          },
        },
      ],
    },

    // ─────────────────────────── Unsorted input ───────────────────────────
    // The official examples are already sorted. This case shows qsort moving values.
    {
      name: 'Unsorted input',
      input: 'nums = [3, 1, 4, 1]',
      expected: true,
      steps: [
        {
          line: 10,
          vars: { nums: [3, 1, 4, 1], numsSize: 4 },
          note: 'Call hasDuplicate with nums = [3, 1, 4, 1] and numsSize = 4.',
          visual: { arrays: [{ id: 'nums', label: 'nums', values: [3, 1, 4, 1], ids: [0, 1, 2, 3] }] },
        },
        {
          line: 11,
          vars: { nums: [3, 1, 4, 1], numsSize: 4 },
          note: 'The two 1s are far apart. Sort nums with qsort to make them neighbors.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 1, 4, 1],
                ids: [0, 1, 2, 3],
                cells: [
                  { index: 0, state: 'active' },
                  { index: 1, state: 'active' },
                  { index: 2, state: 'active' },
                  { index: 3, state: 'active' },
                ],
              },
            ],
            message: { text: 'Sorting…', tone: 'info' },
          },
        },
        {
          line: 12,
          vars: { nums: [1, 1, 3, 4], numsSize: 4 },
          note: 'qsort is done: nums = [1, 1, 3, 4]. The two 1s are now next to each other.',
          visual: {
            // ids follow each value to its new place: 1 (was index 1), 1 (was 3), 3 (was 0), 4 (was 2).
            arrays: [{ id: 'nums', label: 'nums', values: [1, 1, 3, 4], ids: [1, 3, 0, 2] }],
            message: { text: 'Sorted', tone: 'info' },
          },
        },
        {
          line: 12,
          iteration: 1,
          vars: { nums: [1, 1, 3, 4], numsSize: 4, i: 1 },
          note: 'The loop starts with i = 1. Check i < numsSize: 1 < 4 is true, so enter the loop.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 1, 3, 4],
                ids: [1, 3, 0, 2],
                pointers: [
                  { name: 'i - 1', index: 0, color: 'purple' },
                  { name: 'i', index: 1, color: 'blue' },
                ],
              },
            ],
          },
        },
        {
          line: 13,
          iteration: 1,
          vars: { nums: [1, 1, 3, 4], numsSize: 4, i: 1 },
          note: 'Compare nums[1] = 1 with nums[0] = 1. They are equal!',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 1, 3, 4],
                ids: [1, 3, 0, 2],
                pointers: [
                  { name: 'i - 1', index: 0, color: 'purple' },
                  { name: 'i', index: 1, color: 'blue' },
                ],
                cells: [
                  { index: 0, state: 'compare' },
                  { index: 1, state: 'compare' },
                ],
                lifted: [0, 1],
              },
            ],
          },
        },
        {
          line: 14,
          iteration: 1,
          vars: { nums: [1, 1, 3, 4], numsSize: 4, i: 1 },
          note: 'nums[1] == nums[0], so the value 1 appears twice. Return true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 1, 3, 4],
                ids: [1, 3, 0, 2],
                pointers: [
                  { name: 'i - 1', index: 0, color: 'purple' },
                  { name: 'i', index: 1, color: 'blue' },
                ],
                cells: [
                  { index: 0, state: 'match' },
                  { index: 1, state: 'match' },
                ],
                lifted: [0, 1],
              },
            ],
            message: { text: 'Duplicate found: 1', tone: 'success' },
          },
        },
        {
          line: 18,
          vars: { nums: [1, 1, 3, 4], numsSize: 4 },
          note: 'hasDuplicate returns true. It never had to look at 3 or 4.',
          returned: true,
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 1, 3, 4],
                ids: [1, 3, 0, 2],
                cells: [
                  { index: 0, state: 'match' },
                  { index: 1, state: 'match' },
                  { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Returned true', tone: 'success' },
          },
        },
      ],
    },
  ],
};
