import type { Problem, Solution } from '../types/trace';

/*
 * Contains Duplicate (NeetCode 150 · Arrays & Hashing)
 * Two solutions: sorting (O(1) extra space) and a hash set (O(n) average time).
 *
 * Sorting. Line numbers used by its steps:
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

const sortingCode = `#include <stdbool.h>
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

// ════════════════════════════ Solution 1: Sorting ════════════════════════════
const sorting: Solution = {
  name: 'Sorting',
  approach:
    'Sort the array first. After sorting, equal values sit next to each other. ' +
    'Then one pass compares each value with the one before it. If any pair is equal, the array has a duplicate.',
  complexity: { time: 'O(n log n)', space: 'O(1) extra (sorts in place)' },
  code: sortingCode,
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

/*
 * Hash set. Line numbers used by its steps:
 *   4  bool hasDuplicate(int *nums, int numsSize) {
 *   5      int cap = numsSize * 2;
 *   6      int *keys = calloc(cap, sizeof(int));
 *   7      bool *used = calloc(cap, sizeof(bool));
 *   8      bool found = false;
 *   9      for (int i = 0; i < numsSize; i++) {
 *  10          int h = ((nums[i] % cap) + cap) % cap;
 *  11          while (used[h] && keys[h] != nums[i]) {
 *  12              h = (h + 1) % cap;
 *  13          }
 *  14          if (used[h]) {
 *  15              found = true;
 *  16              break;
 *  17          }
 *  18          used[h] = true;
 *  19          keys[h] = nums[i];
 *  20      }
 *  21      free(keys);
 *  22      free(used);
 *  23      return found;
 *  24  }
 */

const hashSetCode = `#include <stdbool.h>
#include <stdlib.h>

bool hasDuplicate(int *nums, int numsSize) {
    int cap = numsSize * 2;
    int *keys = calloc(cap, sizeof(int));
    bool *used = calloc(cap, sizeof(bool));
    bool found = false;
    for (int i = 0; i < numsSize; i++) {
        int h = ((nums[i] % cap) + cap) % cap;
        while (used[h] && keys[h] != nums[i]) {
            h = (h + 1) % cap;
        }
        if (used[h]) {
            found = true;
            break;
        }
        used[h] = true;
        keys[h] = nums[i];
    }
    free(keys);
    free(used);
    return found;
}`;

// ════════════════════════════ Solution 2: Hash set ════════════════════════════
const hashSet: Solution = {
  name: 'Hash set',
  approach:
    'C has no built-in set, so we build a small one: a hash table with open addressing. ' +
    'Each value hashes to a slot (value mod cap). If the slot is taken by another value, we probe the next slot. ' +
    'If we find the same value, it is a duplicate. If we reach an empty slot, the value is new, so we store it there.',
  complexity: { time: 'O(n) on average', space: 'O(n) for the table' },
  code: hashSetCode,
  functionName: 'hasDuplicate',
  watch: ['nums[i]', 'h', 'used[h]', 'keys[h]'],
  iterationColumns: ['i', 'nums[i]', 'h', 'found'],
  cases: [
    // ────────────────────── Example 1 ───────────────────────
    {
      name: 'Example 1',
      input: 'nums = [1, 2, 3, 3]',
      expected: true,
      steps: [
        {
          line: 4,
          vars: { nums: [1, 2, 3, 3], numsSize: 4 },
          note: 'Call hasDuplicate with nums = [1, 2, 3, 3] and numsSize = 4.',
          visual: { arrays: [{ id: 'nums', label: 'nums', values: [1, 2, 3, 3] }] },
        },
        {
          line: 5,
          vars: { nums: [1, 2, 3, 3], numsSize: 4 },
          note: 'Pick the table size: cap = numsSize * 2 = 8. A table that is at most half full always has a free slot, and probes stay short.',
          visual: { arrays: [{ id: 'nums', label: 'nums', values: [1, 2, 3, 3] }] },
        },
        {
          line: 6,
          vars: { nums: [1, 2, 3, 3], numsSize: 4, cap: 8 },
          note: 'calloc makes keys: 8 ints, all 0. keys[h] holds the value stored in slot h.',
          visual: { arrays: [{ id: 'nums', label: 'nums', values: [1, 2, 3, 3] }] },
        },
        {
          line: 7,
          vars: { nums: [1, 2, 3, 3], numsSize: 4, cap: 8, keys: [0, 0, 0, 0, 0, 0, 0, 0] },
          note: 'calloc makes used: 8 bools, all false. used[h] says whether slot h holds a value.',
          visual: {
            arrays: [
              { id: 'nums', label: 'nums', values: [1, 2, 3, 3] },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 8,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
          },
          note: 'found starts as false. It turns true when a value shows up a second time.',
          visual: {
            arrays: [
              { id: 'nums', label: 'nums', values: [1, 2, 3, 3] },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Hash table: 8 empty slots', tone: 'info' },
          },
        },
        {
          line: 9,
          iteration: 1,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
            found: false,
            i: 0,
          },
          note: 'The loop starts with i = 0. Check 0 < 4: true, so enter the loop.',
          visual: {
            arrays: [
              { id: 'nums', label: 'nums', values: [1, 2, 3, 3], pointers: [{ name: 'i', index: 0, color: 'blue' }] },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 10,
          iteration: 1,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
            found: false,
            i: 0,
          },
          note: 'Hash nums[0] = 1: ((1 % 8) + 8) % 8 = 1. Start looking at slot 1.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 11,
          iteration: 1,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
            found: false,
            i: 0,
            h: 1,
          },
          note: 'used[1] is false, so slot 1 is empty. The condition is false, so stop probing.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 1, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'compare' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [1],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'compare' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 14,
          iteration: 1,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
            found: false,
            i: 0,
            h: 1,
          },
          note: 'used[1] is false, so 1 is new. Skip the if and store it.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 1, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [1],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 18,
          iteration: 1,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
            found: false,
            i: 0,
            h: 1,
          },
          note: 'Mark slot 1 as taken: used[1] = true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 1, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [1],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 19,
          iteration: 1,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, true, false, false, false, false, false, false],
            found: false,
            i: 0,
            h: 1,
          },
          note: 'Store 1 in keys[1].',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 1, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [1],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 9,
          iteration: 2,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 0, 0, 0, 0, 0, 0],
            used: [false, true, false, false, false, false, false, false],
            found: false,
            i: 1,
          },
          note: 'i++ makes i = 1. Check 1 < 4: true, so keep looping.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 10,
          iteration: 2,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 0, 0, 0, 0, 0, 0],
            used: [false, true, false, false, false, false, false, false],
            found: false,
            i: 1,
          },
          note: 'Hash nums[1] = 2: ((2 % 8) + 8) % 8 = 2. Start looking at slot 2.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 11,
          iteration: 2,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 0, 0, 0, 0, 0, 0],
            used: [false, true, false, false, false, false, false, false],
            found: false,
            i: 1,
            h: 2,
          },
          note: 'used[2] is false, so slot 2 is empty. The condition is false, so stop probing.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 2, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'compare' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
                lifted: [2],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'compare' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 14,
          iteration: 2,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 0, 0, 0, 0, 0, 0],
            used: [false, true, false, false, false, false, false, false],
            found: false,
            i: 1,
            h: 2,
          },
          note: 'used[2] is false, so 2 is new. Skip the if and store it.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 2, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'active' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
                lifted: [2],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'active' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 18,
          iteration: 2,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 0, 0, 0, 0, 0, 0],
            used: [false, true, false, false, false, false, false, false],
            found: false,
            i: 1,
            h: 2,
          },
          note: 'Mark slot 2 as taken: used[2] = true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 2, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'active' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
                lifted: [2],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'active' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 19,
          iteration: 2,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 0, 0, 0, 0, 0, 0],
            used: [false, true, true, false, false, false, false, false],
            found: false,
            i: 1,
            h: 2,
          },
          note: 'Store 2 in keys[2].',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 2, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'active' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
                lifted: [2],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'active' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 9,
          iteration: 3,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 0, 0, 0, 0, 0],
            used: [false, true, true, false, false, false, false, false],
            found: false,
            i: 2,
          },
          note: 'i++ makes i = 2. Check 2 < 4: true, so keep looping.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 10,
          iteration: 3,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 0, 0, 0, 0, 0],
            used: [false, true, true, false, false, false, false, false],
            found: false,
            i: 2,
          },
          note: 'Hash nums[2] = 3: ((3 % 8) + 8) % 8 = 3. Start looking at slot 3.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 11,
          iteration: 3,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 0, 0, 0, 0, 0],
            used: [false, true, true, false, false, false, false, false],
            found: false,
            i: 2,
            h: 3,
          },
          note: 'used[3] is false, so slot 3 is empty. The condition is false, so stop probing.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'compare' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'compare' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 14,
          iteration: 3,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 0, 0, 0, 0, 0],
            used: [false, true, true, false, false, false, false, false],
            found: false,
            i: 2,
            h: 3,
          },
          note: 'used[3] is false, so 3 is new. Skip the if and store it.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'active' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'active' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 18,
          iteration: 3,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 0, 0, 0, 0, 0],
            used: [false, true, true, false, false, false, false, false],
            found: false,
            i: 2,
            h: 3,
          },
          note: 'Mark slot 3 as taken: used[3] = true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'active' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'active' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 19,
          iteration: 3,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 0, 0, 0, 0, 0],
            used: [false, true, true, true, false, false, false, false],
            found: false,
            i: 2,
            h: 3,
          },
          note: 'Store 3 in keys[3].',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'active' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'active' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 9,
          iteration: 4,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 0, 0, 0, 0],
            used: [false, true, true, true, false, false, false, false],
            found: false,
            i: 3,
          },
          note: 'i++ makes i = 3. Check 3 < 4: true, so keep looping.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' }],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 10,
          iteration: 4,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 0, 0, 0, 0],
            used: [false, true, true, true, false, false, false, false],
            found: false,
            i: 3,
          },
          note: 'Hash nums[3] = 3: ((3 % 8) + 8) % 8 = 3. Start looking at slot 3.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' },
                  { index: 3, state: 'active' },
                ],
                lifted: [3],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 11,
          iteration: 4,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 0, 0, 0, 0],
            used: [false, true, true, true, false, false, false, false],
            found: false,
            i: 3,
            h: 3,
          },
          note: 'Slot 3 holds 3, the same as nums[3]. The condition is false, so stop probing.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' },
                  { index: 3, state: 'active' },
                ],
                lifted: [3],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'match' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'match' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 14,
          iteration: 4,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 0, 0, 0, 0],
            used: [false, true, true, true, false, false, false, false],
            found: false,
            i: 3,
            h: 3,
          },
          note: 'used[3] is true, so 3 is already in the table. nums[2] and nums[3] are equal.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'match' },
                  { index: 3, state: 'match' },
                ],
                lifted: [3],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'match' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'match' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Duplicate found: 3', tone: 'success' },
          },
        },
        {
          line: 15,
          iteration: 4,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 0, 0, 0, 0],
            used: [false, true, true, true, false, false, false, false],
            found: false,
            i: 3,
            h: 3,
          },
          note: 'Set found = true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'match' },
                  { index: 3, state: 'match' },
                ],
                lifted: [3],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'match' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'match' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Duplicate found: 3', tone: 'success' },
          },
        },
        {
          line: 16,
          iteration: 4,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 0, 0, 0, 0],
            used: [false, true, true, true, false, false, false, false],
            found: true,
            i: 3,
            h: 3,
          },
          note: 'break leaves the loop now. The rest of nums is never read.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'match' },
                  { index: 3, state: 'match' },
                ],
                lifted: [3],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'match' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'match' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Duplicate found: 3', tone: 'success' },
          },
        },
        {
          line: 21,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 0, 0, 0, 0],
            used: [false, true, true, true, false, false, false, false],
            found: true,
          },
          note: 'Before returning, give the memory back. free(keys) releases the keys array.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'match' },
                  { index: 3, state: 'match' },
                ],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Duplicate found: 3', tone: 'success' },
          },
        },
        {
          line: 22,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 0, 0, 0, 0],
            used: [false, true, true, true, false, false, false, false],
            found: true,
          },
          note: 'free(used) releases the used array.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'match' },
                  { index: 3, state: 'match' },
                ],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Duplicate found: 3', tone: 'success' },
          },
        },
        {
          line: 23,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 0, 0, 0, 0],
            used: [false, true, true, true, false, false, false, false],
            found: true,
          },
          note: 'Return found, which is true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'match' },
                  { index: 3, state: 'match' },
                ],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Memory freed', tone: 'info' },
          },
        },
        {
          line: 24,
          vars: {
            nums: [1, 2, 3, 3],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 0, 0, 0, 0],
            used: [false, true, true, true, false, false, false, false],
            found: true,
          },
          note: 'hasDuplicate returns true.',
          returned: true,
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 3],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'match' },
                  { index: 3, state: 'match' },
                ],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Returned true', tone: 'success' },
          },
        },
      ],
    },
    // ────────────────────── Example 2 ───────────────────────
    {
      name: 'Example 2',
      input: 'nums = [1, 2, 3, 4]',
      expected: false,
      steps: [
        {
          line: 4,
          vars: { nums: [1, 2, 3, 4], numsSize: 4 },
          note: 'Call hasDuplicate with nums = [1, 2, 3, 4] and numsSize = 4.',
          visual: { arrays: [{ id: 'nums', label: 'nums', values: [1, 2, 3, 4] }] },
        },
        {
          line: 5,
          vars: { nums: [1, 2, 3, 4], numsSize: 4 },
          note: 'Pick the table size: cap = numsSize * 2 = 8. A table that is at most half full always has a free slot, and probes stay short.',
          visual: { arrays: [{ id: 'nums', label: 'nums', values: [1, 2, 3, 4] }] },
        },
        {
          line: 6,
          vars: { nums: [1, 2, 3, 4], numsSize: 4, cap: 8 },
          note: 'calloc makes keys: 8 ints, all 0. keys[h] holds the value stored in slot h.',
          visual: { arrays: [{ id: 'nums', label: 'nums', values: [1, 2, 3, 4] }] },
        },
        {
          line: 7,
          vars: { nums: [1, 2, 3, 4], numsSize: 4, cap: 8, keys: [0, 0, 0, 0, 0, 0, 0, 0] },
          note: 'calloc makes used: 8 bools, all false. used[h] says whether slot h holds a value.',
          visual: {
            arrays: [
              { id: 'nums', label: 'nums', values: [1, 2, 3, 4] },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 8,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
          },
          note: 'found starts as false. It turns true when a value shows up a second time.',
          visual: {
            arrays: [
              { id: 'nums', label: 'nums', values: [1, 2, 3, 4] },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Hash table: 8 empty slots', tone: 'info' },
          },
        },
        {
          line: 9,
          iteration: 1,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
            found: false,
            i: 0,
          },
          note: 'The loop starts with i = 0. Check 0 < 4: true, so enter the loop.',
          visual: {
            arrays: [
              { id: 'nums', label: 'nums', values: [1, 2, 3, 4], pointers: [{ name: 'i', index: 0, color: 'blue' }] },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 10,
          iteration: 1,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
            found: false,
            i: 0,
          },
          note: 'Hash nums[0] = 1: ((1 % 8) + 8) % 8 = 1. Start looking at slot 1.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 11,
          iteration: 1,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
            found: false,
            i: 0,
            h: 1,
          },
          note: 'used[1] is false, so slot 1 is empty. The condition is false, so stop probing.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 1, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'compare' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [1],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'compare' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 14,
          iteration: 1,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
            found: false,
            i: 0,
            h: 1,
          },
          note: 'used[1] is false, so 1 is new. Skip the if and store it.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 1, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [1],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 18,
          iteration: 1,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
            found: false,
            i: 0,
            h: 1,
          },
          note: 'Mark slot 1 as taken: used[1] = true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 1, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [1],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 19,
          iteration: 1,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, true, false, false, false, false, false, false],
            found: false,
            i: 0,
            h: 1,
          },
          note: 'Store 1 in keys[1].',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 1, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [1],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 9,
          iteration: 2,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 0, 0, 0, 0, 0, 0],
            used: [false, true, false, false, false, false, false, false],
            found: false,
            i: 1,
          },
          note: 'i++ makes i = 1. Check 1 < 4: true, so keep looping.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 10,
          iteration: 2,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 0, 0, 0, 0, 0, 0],
            used: [false, true, false, false, false, false, false, false],
            found: false,
            i: 1,
          },
          note: 'Hash nums[1] = 2: ((2 % 8) + 8) % 8 = 2. Start looking at slot 2.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 11,
          iteration: 2,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 0, 0, 0, 0, 0, 0],
            used: [false, true, false, false, false, false, false, false],
            found: false,
            i: 1,
            h: 2,
          },
          note: 'used[2] is false, so slot 2 is empty. The condition is false, so stop probing.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 2, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'compare' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
                lifted: [2],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'compare' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 14,
          iteration: 2,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 0, 0, 0, 0, 0, 0],
            used: [false, true, false, false, false, false, false, false],
            found: false,
            i: 1,
            h: 2,
          },
          note: 'used[2] is false, so 2 is new. Skip the if and store it.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 2, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'active' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
                lifted: [2],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'active' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 18,
          iteration: 2,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 0, 0, 0, 0, 0, 0],
            used: [false, true, false, false, false, false, false, false],
            found: false,
            i: 1,
            h: 2,
          },
          note: 'Mark slot 2 as taken: used[2] = true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 2, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'active' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
                lifted: [2],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'active' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 19,
          iteration: 2,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 0, 0, 0, 0, 0, 0],
            used: [false, true, true, false, false, false, false, false],
            found: false,
            i: 1,
            h: 2,
          },
          note: 'Store 2 in keys[2].',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 2, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'active' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
                lifted: [2],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'active' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 9,
          iteration: 3,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 0, 0, 0, 0, 0],
            used: [false, true, true, false, false, false, false, false],
            found: false,
            i: 2,
          },
          note: 'i++ makes i = 2. Check 2 < 4: true, so keep looping.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 10,
          iteration: 3,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 0, 0, 0, 0, 0],
            used: [false, true, true, false, false, false, false, false],
            found: false,
            i: 2,
          },
          note: 'Hash nums[2] = 3: ((3 % 8) + 8) % 8 = 3. Start looking at slot 3.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 11,
          iteration: 3,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 0, 0, 0, 0, 0],
            used: [false, true, true, false, false, false, false, false],
            found: false,
            i: 2,
            h: 3,
          },
          note: 'used[3] is false, so slot 3 is empty. The condition is false, so stop probing.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'compare' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'compare' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 14,
          iteration: 3,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 0, 0, 0, 0, 0],
            used: [false, true, true, false, false, false, false, false],
            found: false,
            i: 2,
            h: 3,
          },
          note: 'used[3] is false, so 3 is new. Skip the if and store it.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'active' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'active' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 18,
          iteration: 3,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 0, 0, 0, 0, 0],
            used: [false, true, true, false, false, false, false, false],
            found: false,
            i: 2,
            h: 3,
          },
          note: 'Mark slot 3 as taken: used[3] = true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'active' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'active' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 19,
          iteration: 3,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 0, 0, 0, 0, 0],
            used: [false, true, true, true, false, false, false, false],
            found: false,
            i: 2,
            h: 3,
          },
          note: 'Store 3 in keys[3].',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'active' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 3, state: 'active' }, { index: 4, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 9,
          iteration: 4,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 0, 0, 0, 0],
            used: [false, true, true, true, false, false, false, false],
            found: false,
            i: 3,
          },
          note: 'i++ makes i = 3. Check 3 < 4: true, so keep looping.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' }],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 10,
          iteration: 4,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 0, 0, 0, 0],
            used: [false, true, true, true, false, false, false, false],
            found: false,
            i: 3,
          },
          note: 'Hash nums[3] = 4: ((4 % 8) + 8) % 8 = 4. Start looking at slot 4.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' },
                  { index: 3, state: 'active' },
                ],
                lifted: [3],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 11,
          iteration: 4,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 0, 0, 0, 0],
            used: [false, true, true, true, false, false, false, false],
            found: false,
            i: 3,
            h: 4,
          },
          note: 'used[4] is false, so slot 4 is empty. The condition is false, so stop probing.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' },
                  { index: 3, state: 'active' },
                ],
                lifted: [3],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 4, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'compare' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [4],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'compare' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 14,
          iteration: 4,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 0, 0, 0, 0],
            used: [false, true, true, true, false, false, false, false],
            found: false,
            i: 3,
            h: 4,
          },
          note: 'used[4] is false, so 4 is new. Skip the if and store it.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' },
                  { index: 3, state: 'active' },
                ],
                lifted: [3],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 4, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'active' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [4],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'active' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 18,
          iteration: 4,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 0, 0, 0, 0],
            used: [false, true, true, true, false, false, false, false],
            found: false,
            i: 3,
            h: 4,
          },
          note: 'Mark slot 4 as taken: used[4] = true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' },
                  { index: 3, state: 'active' },
                ],
                lifted: [3],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 4, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'active' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [4],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'active' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 19,
          iteration: 4,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 0, 0, 0, 0],
            used: [false, true, true, true, true, false, false, false],
            found: false,
            i: 3,
            h: 4,
          },
          note: 'Store 4 in keys[4].',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' },
                  { index: 3, state: 'active' },
                ],
                lifted: [3],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 4, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'active' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [4],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, true, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 4, state: 'active' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 9,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 4, 0, 0, 0],
            used: [false, true, true, true, true, false, false, false],
            found: false,
            i: 4,
          },
          note: 'i++ makes i = 4. Check 4 < 4: false, so the loop ends.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                pointers: [{ name: 'i', index: 4, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' },
                  { index: 3, state: 'done' },
                ],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 4, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, true, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Loop finished', tone: 'info' },
          },
        },
        {
          line: 21,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 4, 0, 0, 0],
            used: [false, true, true, true, true, false, false, false],
            found: false,
          },
          note: 'No value showed up twice. Before returning, free(keys) releases the keys array.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' },
                  { index: 3, state: 'done' },
                ],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 4, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, true, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 22,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 4, 0, 0, 0],
            used: [false, true, true, true, true, false, false, false],
            found: false,
          },
          note: 'free(used) releases the used array.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' },
                  { index: 3, state: 'done' },
                ],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 4, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, true, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 23,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 4, 0, 0, 0],
            used: [false, true, true, true, true, false, false, false],
            found: false,
          },
          note: 'Return found, which is false.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' },
                  { index: 3, state: 'done' },
                ],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 4, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, true, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Memory freed', tone: 'info' },
          },
        },
        {
          line: 24,
          vars: {
            nums: [1, 2, 3, 4],
            numsSize: 4,
            cap: 8,
            keys: [0, 1, 2, 3, 4, 0, 0, 0],
            used: [false, true, true, true, true, false, false, false],
            found: false,
          },
          note: 'hasDuplicate returns false.',
          returned: false,
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [1, 2, 3, 4],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' },
                  { index: 3, state: 'done' },
                ],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 1, 2, 3, 4, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, true, true, true, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Returned false', tone: 'info' },
          },
        },
      ],
    },
    // ────────────────────── Collision ───────────────────────
    // The examples never collide. Here 3 and 11 both hash to slot 3 (cap = 8),
    // so 11 has to probe to slot 4. The second 11 then finds it after one probe.
    {
      name: 'Collision',
      input: 'nums = [3, 11, 7, 11]',
      expected: true,
      steps: [
        {
          line: 4,
          vars: { nums: [3, 11, 7, 11], numsSize: 4 },
          note: 'Call hasDuplicate with nums = [3, 11, 7, 11] and numsSize = 4.',
          visual: { arrays: [{ id: 'nums', label: 'nums', values: [3, 11, 7, 11] }] },
        },
        {
          line: 5,
          vars: { nums: [3, 11, 7, 11], numsSize: 4 },
          note: 'Pick the table size: cap = numsSize * 2 = 8. A table that is at most half full always has a free slot, and probes stay short.',
          visual: { arrays: [{ id: 'nums', label: 'nums', values: [3, 11, 7, 11] }] },
        },
        {
          line: 6,
          vars: { nums: [3, 11, 7, 11], numsSize: 4, cap: 8 },
          note: 'calloc makes keys: 8 ints, all 0. keys[h] holds the value stored in slot h.',
          visual: { arrays: [{ id: 'nums', label: 'nums', values: [3, 11, 7, 11] }] },
        },
        {
          line: 7,
          vars: { nums: [3, 11, 7, 11], numsSize: 4, cap: 8, keys: [0, 0, 0, 0, 0, 0, 0, 0] },
          note: 'calloc makes used: 8 bools, all false. used[h] says whether slot h holds a value.',
          visual: {
            arrays: [
              { id: 'nums', label: 'nums', values: [3, 11, 7, 11] },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 8,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
          },
          note: 'found starts as false. It turns true when a value shows up a second time.',
          visual: {
            arrays: [
              { id: 'nums', label: 'nums', values: [3, 11, 7, 11] },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Hash table: 8 empty slots', tone: 'info' },
          },
        },
        {
          line: 9,
          iteration: 1,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
            found: false,
            i: 0,
          },
          note: 'The loop starts with i = 0. Check 0 < 4: true, so enter the loop.',
          visual: {
            arrays: [
              { id: 'nums', label: 'nums', values: [3, 11, 7, 11], pointers: [{ name: 'i', index: 0, color: 'blue' }] },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 10,
          iteration: 1,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
            found: false,
            i: 0,
          },
          note: 'Hash nums[0] = 3: ((3 % 8) + 8) % 8 = 3. Start looking at slot 3.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 11,
          iteration: 1,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
            found: false,
            i: 0,
            h: 3,
          },
          note: 'used[3] is false, so slot 3 is empty. The condition is false, so stop probing.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'compare' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'compare' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 14,
          iteration: 1,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
            found: false,
            i: 0,
            h: 3,
          },
          note: 'used[3] is false, so 3 is new. Skip the if and store it.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'active' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'active' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 18,
          iteration: 1,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false, false, false],
            found: false,
            i: 0,
            h: 3,
          },
          note: 'Mark slot 3 as taken: used[3] = true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'active' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'active' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 19,
          iteration: 1,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 0, 0, 0, 0, 0],
            used: [false, false, false, true, false, false, false, false],
            found: false,
            i: 0,
            h: 3,
          },
          note: 'Store 3 in keys[3].',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'active' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'active' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 9,
          iteration: 2,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 0, 0, 0, 0],
            used: [false, false, false, true, false, false, false, false],
            found: false,
            i: 1,
          },
          note: 'i++ makes i = 1. Check 1 < 4: true, so keep looping.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 10,
          iteration: 2,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 0, 0, 0, 0],
            used: [false, false, false, true, false, false, false, false],
            found: false,
            i: 1,
          },
          note: 'Hash nums[1] = 11: ((11 % 8) + 8) % 8 = 3. Start looking at slot 3.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 11,
          iteration: 2,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 0, 0, 0, 0],
            used: [false, false, false, true, false, false, false, false],
            found: false,
            i: 1,
            h: 3,
          },
          note: 'Slot 3 is taken by 3, not 11. This is a collision, so the condition is true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'mismatch' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'mismatch' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Collision at slot 3', tone: 'warning' },
          },
        },
        {
          line: 12,
          iteration: 2,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 0, 0, 0, 0],
            used: [false, false, false, true, false, false, false, false],
            found: false,
            i: 1,
            h: 3,
          },
          note: 'Probe the next slot: h = (3 + 1) % 8 = 4.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'mismatch' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'mismatch' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Collision at slot 3', tone: 'warning' },
          },
        },
        {
          line: 11,
          iteration: 2,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 0, 0, 0, 0],
            used: [false, false, false, true, false, false, false, false],
            found: false,
            i: 1,
            h: 4,
          },
          note: 'used[4] is false, so slot 4 is empty. The condition is false, so stop probing.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 4, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'compare' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
                lifted: [4],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'compare' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 14,
          iteration: 2,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 0, 0, 0, 0],
            used: [false, false, false, true, false, false, false, false],
            found: false,
            i: 1,
            h: 4,
          },
          note: 'used[4] is false, so 11 is new. Skip the if and store it.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 4, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'active' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
                lifted: [4],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'active' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 18,
          iteration: 2,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 0, 0, 0, 0],
            used: [false, false, false, true, false, false, false, false],
            found: false,
            i: 1,
            h: 4,
          },
          note: 'Mark slot 4 as taken: used[4] = true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 4, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'active' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
                lifted: [4],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'active' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 19,
          iteration: 2,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 0, 0, 0, 0],
            used: [false, false, false, true, true, false, false, false],
            found: false,
            i: 1,
            h: 4,
          },
          note: 'Store 11 in keys[4].',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 4, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'active' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
                lifted: [4],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'active' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                  { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 9,
          iteration: 3,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 0],
            used: [false, false, false, true, true, false, false, false],
            found: false,
            i: 2,
          },
          note: 'i++ makes i = 2. Check 2 < 4: true, so keep looping.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 10,
          iteration: 3,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 0],
            used: [false, false, false, true, true, false, false, false],
            found: false,
            i: 2,
          },
          note: 'Hash nums[2] = 7: ((7 % 8) + 8) % 8 = 7. Start looking at slot 7.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 11,
          iteration: 3,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 0],
            used: [false, false, false, true, true, false, false, false],
            found: false,
            i: 2,
            h: 7,
          },
          note: 'used[7] is false, so slot 7 is empty. The condition is false, so stop probing.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 0],
                pointers: [{ name: 'h', index: 7, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'compare' },
                ],
                lifted: [7],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'compare' },
                ],
              },
            ],
          },
        },
        {
          line: 14,
          iteration: 3,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 0],
            used: [false, false, false, true, true, false, false, false],
            found: false,
            i: 2,
            h: 7,
          },
          note: 'used[7] is false, so 7 is new. Skip the if and store it.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 0],
                pointers: [{ name: 'h', index: 7, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'active' },
                ],
                lifted: [7],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'active' },
                ],
              },
            ],
          },
        },
        {
          line: 18,
          iteration: 3,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 0],
            used: [false, false, false, true, true, false, false, false],
            found: false,
            i: 2,
            h: 7,
          },
          note: 'Mark slot 7 as taken: used[7] = true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 0],
                pointers: [{ name: 'h', index: 7, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'active' },
                ],
                lifted: [7],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'active' },
                ],
              },
            ],
          },
        },
        {
          line: 19,
          iteration: 3,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 0],
            used: [false, false, false, true, true, false, false, true],
            found: false,
            i: 2,
            h: 7,
          },
          note: 'Store 7 in keys[7].',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 0],
                pointers: [{ name: 'h', index: 7, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'active' },
                ],
                lifted: [7],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' }, { index: 7, state: 'active' },
                ],
              },
            ],
          },
        },
        {
          line: 9,
          iteration: 4,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 7],
            used: [false, false, false, true, true, false, false, true],
            found: false,
            i: 3,
          },
          note: 'i++ makes i = 3. Check 3 < 4: true, so keep looping.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' }],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 7],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 10,
          iteration: 4,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 7],
            used: [false, false, false, true, true, false, false, true],
            found: false,
            i: 3,
          },
          note: 'Hash nums[3] = 11: ((11 % 8) + 8) % 8 = 3. Start looking at slot 3.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' },
                  { index: 3, state: 'active' },
                ],
                lifted: [3],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 7],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 11,
          iteration: 4,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 7],
            used: [false, false, false, true, true, false, false, true],
            found: false,
            i: 3,
            h: 3,
          },
          note: 'Slot 3 is taken by 3, not 11. This is a collision, so the condition is true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' },
                  { index: 3, state: 'active' },
                ],
                lifted: [3],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 7],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'mismatch' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'mismatch' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Collision at slot 3', tone: 'warning' },
          },
        },
        {
          line: 12,
          iteration: 4,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 7],
            used: [false, false, false, true, true, false, false, true],
            found: false,
            i: 3,
            h: 3,
          },
          note: 'Probe the next slot: h = (3 + 1) % 8 = 4.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' },
                  { index: 3, state: 'active' },
                ],
                lifted: [3],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 7],
                pointers: [{ name: 'h', index: 3, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'mismatch' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
                lifted: [3],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'mismatch' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Collision at slot 3', tone: 'warning' },
          },
        },
        {
          line: 11,
          iteration: 4,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 7],
            used: [false, false, false, true, true, false, false, true],
            found: false,
            i: 3,
            h: 4,
          },
          note: 'Slot 4 holds 11, the same as nums[3]. The condition is false, so stop probing.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' },
                  { index: 3, state: 'active' },
                ],
                lifted: [3],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 7],
                pointers: [{ name: 'h', index: 4, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'match' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
                lifted: [4],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'match' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 14,
          iteration: 4,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 7],
            used: [false, false, false, true, true, false, false, true],
            found: false,
            i: 3,
            h: 4,
          },
          note: 'used[4] is true, so 11 is already in the table. nums[1] and nums[3] are equal.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'match' }, { index: 2, state: 'done' },
                  { index: 3, state: 'match' },
                ],
                lifted: [3],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 7],
                pointers: [{ name: 'h', index: 4, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'match' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
                lifted: [4],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'match' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Duplicate found: 11', tone: 'success' },
          },
        },
        {
          line: 15,
          iteration: 4,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 7],
            used: [false, false, false, true, true, false, false, true],
            found: false,
            i: 3,
            h: 4,
          },
          note: 'Set found = true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'match' }, { index: 2, state: 'done' },
                  { index: 3, state: 'match' },
                ],
                lifted: [3],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 7],
                pointers: [{ name: 'h', index: 4, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'match' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
                lifted: [4],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'match' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Duplicate found: 11', tone: 'success' },
          },
        },
        {
          line: 16,
          iteration: 4,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 7],
            used: [false, false, false, true, true, false, false, true],
            found: true,
            i: 3,
            h: 4,
          },
          note: 'break leaves the loop now. The rest of nums is never read.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'match' }, { index: 2, state: 'done' },
                  { index: 3, state: 'match' },
                ],
                lifted: [3],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 7],
                pointers: [{ name: 'h', index: 4, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'match' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
                lifted: [4],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 4, state: 'match' }, { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Duplicate found: 11', tone: 'success' },
          },
        },
        {
          line: 21,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 7],
            used: [false, false, false, true, true, false, false, true],
            found: true,
          },
          note: 'Before returning, give the memory back. free(keys) releases the keys array.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'match' }, { index: 2, state: 'done' },
                  { index: 3, state: 'match' },
                ],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 7],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Duplicate found: 11', tone: 'success' },
          },
        },
        {
          line: 22,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 7],
            used: [false, false, false, true, true, false, false, true],
            found: true,
          },
          note: 'free(used) releases the used array.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'match' }, { index: 2, state: 'done' },
                  { index: 3, state: 'match' },
                ],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 7],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 5, state: 'dim' }, { index: 6, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Duplicate found: 11', tone: 'success' },
          },
        },
        {
          line: 23,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 7],
            used: [false, false, false, true, true, false, false, true],
            found: true,
          },
          note: 'Return found, which is true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'match' }, { index: 2, state: 'done' },
                  { index: 3, state: 'match' },
                ],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 7],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Memory freed', tone: 'info' },
          },
        },
        {
          line: 24,
          vars: {
            nums: [3, 11, 7, 11],
            numsSize: 4,
            cap: 8,
            keys: [0, 0, 0, 3, 11, 0, 0, 7],
            used: [false, false, false, true, true, false, false, true],
            found: true,
          },
          note: 'hasDuplicate returns true.',
          returned: true,
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [3, 11, 7, 11],
                cells: [
                  { index: 0, state: 'done' }, { index: 1, state: 'match' }, { index: 2, state: 'done' },
                  { index: 3, state: 'match' },
                ],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 3, 11, 0, 0, 7],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, true, true, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                  { index: 6, state: 'dim' }, { index: 7, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Returned true', tone: 'success' },
          },
        },
      ],
    },
    // ─────────────── Negative and wrap-around ───────────────
    // A negative value shows why the hash adds cap: in C, -1 % 6 is -1.
    // Then 5 collides with -1 in the last slot, and the probe wraps around to slot 0.
    {
      name: 'Negative and wrap-around',
      input: 'nums = [-1, 7, 5]',
      expected: false,
      steps: [
        {
          line: 4,
          vars: { nums: [-1, 7, 5], numsSize: 3 },
          note: 'Call hasDuplicate with nums = [-1, 7, 5] and numsSize = 3.',
          visual: { arrays: [{ id: 'nums', label: 'nums', values: [-1, 7, 5] }] },
        },
        {
          line: 5,
          vars: { nums: [-1, 7, 5], numsSize: 3 },
          note: 'Pick the table size: cap = numsSize * 2 = 6. A table that is at most half full always has a free slot, and probes stay short.',
          visual: { arrays: [{ id: 'nums', label: 'nums', values: [-1, 7, 5] }] },
        },
        {
          line: 6,
          vars: { nums: [-1, 7, 5], numsSize: 3, cap: 6 },
          note: 'calloc makes keys: 6 ints, all 0. keys[h] holds the value stored in slot h.',
          visual: { arrays: [{ id: 'nums', label: 'nums', values: [-1, 7, 5] }] },
        },
        {
          line: 7,
          vars: { nums: [-1, 7, 5], numsSize: 3, cap: 6, keys: [0, 0, 0, 0, 0, 0] },
          note: 'calloc makes used: 6 bools, all false. used[h] says whether slot h holds a value.',
          visual: {
            arrays: [
              { id: 'nums', label: 'nums', values: [-1, 7, 5] },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 8,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false],
          },
          note: 'found starts as false. It turns true when a value shows up a second time.',
          visual: {
            arrays: [
              { id: 'nums', label: 'nums', values: [-1, 7, 5] },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Hash table: 6 empty slots', tone: 'info' },
          },
        },
        {
          line: 9,
          iteration: 1,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false],
            found: false,
            i: 0,
          },
          note: 'The loop starts with i = 0. Check 0 < 3: true, so enter the loop.',
          visual: {
            arrays: [
              { id: 'nums', label: 'nums', values: [-1, 7, 5], pointers: [{ name: 'i', index: 0, color: 'blue' }] },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 10,
          iteration: 1,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false],
            found: false,
            i: 0,
          },
          note: 'Hash nums[0] = -1: ((-1 % 6) + 6) % 6 = 5. Start looking at slot 5. In C, % keeps the sign (-1 % 6 = -1), so adding cap makes it non-negative.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 11,
          iteration: 1,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false],
            found: false,
            i: 0,
            h: 5,
          },
          note: 'used[5] is false, so slot 5 is empty. The condition is false, so stop probing.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 5, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'compare' },
                ],
                lifted: [5],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'compare' },
                ],
              },
            ],
          },
        },
        {
          line: 14,
          iteration: 1,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false],
            found: false,
            i: 0,
            h: 5,
          },
          note: 'used[5] is false, so -1 is new. Skip the if and store it.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 5, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'active' },
                ],
                lifted: [5],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'active' },
                ],
              },
            ],
          },
        },
        {
          line: 18,
          iteration: 1,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, false],
            found: false,
            i: 0,
            h: 5,
          },
          note: 'Mark slot 5 as taken: used[5] = true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 5, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'active' },
                ],
                lifted: [5],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, false],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'active' },
                ],
              },
            ],
          },
        },
        {
          line: 19,
          iteration: 1,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 0, 0, 0, 0, 0],
            used: [false, false, false, false, false, true],
            found: false,
            i: 0,
            h: 5,
          },
          note: 'Store -1 in keys[5].',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 0, color: 'blue' }],
                cells: [{ index: 0, state: 'active' }],
                lifted: [0],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, 0],
                pointers: [{ name: 'h', index: 5, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'active' },
                ],
                lifted: [5],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'active' },
                ],
              },
            ],
          },
        },
        {
          line: 9,
          iteration: 2,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 0, 0, 0, 0, -1],
            used: [false, false, false, false, false, true],
            found: false,
            i: 1,
          },
          note: 'i++ makes i = 1. Check 1 < 3: true, so keep looping.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, -1],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 10,
          iteration: 2,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 0, 0, 0, 0, -1],
            used: [false, false, false, false, false, true],
            found: false,
            i: 1,
          },
          note: 'Hash nums[1] = 7: ((7 % 6) + 6) % 6 = 1. Start looking at slot 1.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, -1],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 11,
          iteration: 2,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 0, 0, 0, 0, -1],
            used: [false, false, false, false, false, true],
            found: false,
            i: 1,
            h: 1,
          },
          note: 'used[1] is false, so slot 1 is empty. The condition is false, so stop probing.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, -1],
                pointers: [{ name: 'h', index: 1, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'compare' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                ],
                lifted: [1],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'compare' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 14,
          iteration: 2,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 0, 0, 0, 0, -1],
            used: [false, false, false, false, false, true],
            found: false,
            i: 1,
            h: 1,
          },
          note: 'used[1] is false, so 7 is new. Skip the if and store it.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, -1],
                pointers: [{ name: 'h', index: 1, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                ],
                lifted: [1],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 18,
          iteration: 2,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 0, 0, 0, 0, -1],
            used: [false, false, false, false, false, true],
            found: false,
            i: 1,
            h: 1,
          },
          note: 'Mark slot 1 as taken: used[1] = true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, -1],
                pointers: [{ name: 'h', index: 1, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                ],
                lifted: [1],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, false, false, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 19,
          iteration: 2,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 0, 0, 0, 0, -1],
            used: [false, true, false, false, false, true],
            found: false,
            i: 1,
            h: 1,
          },
          note: 'Store 7 in keys[1].',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 1, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'active' }],
                lifted: [1],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 0, 0, 0, 0, -1],
                pointers: [{ name: 'h', index: 1, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                ],
                lifted: [1],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'active' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 9,
          iteration: 3,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 7, 0, 0, 0, -1],
            used: [false, true, false, false, false, true],
            found: false,
            i: 2,
          },
          note: 'i++ makes i = 2. Check 2 < 3: true, so keep looping.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 7, 0, 0, 0, -1],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 10,
          iteration: 3,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 7, 0, 0, 0, -1],
            used: [false, true, false, false, false, true],
            found: false,
            i: 2,
          },
          note: 'Hash nums[2] = 5: ((5 % 6) + 6) % 6 = 5. Start looking at slot 5.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 7, 0, 0, 0, -1],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 11,
          iteration: 3,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 7, 0, 0, 0, -1],
            used: [false, true, false, false, false, true],
            found: false,
            i: 2,
            h: 5,
          },
          note: 'Slot 5 is taken by -1, not 5. This is a collision, so the condition is true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 7, 0, 0, 0, -1],
                pointers: [{ name: 'h', index: 5, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'mismatch' },
                ],
                lifted: [5],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'mismatch' },
                ],
              },
            ],
            message: { text: 'Collision at slot 5', tone: 'warning' },
          },
        },
        {
          line: 12,
          iteration: 3,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 7, 0, 0, 0, -1],
            used: [false, true, false, false, false, true],
            found: false,
            i: 2,
            h: 5,
          },
          note: 'Probe the next slot: h = (5 + 1) % 6 = 0. The % makes the probe wrap around to slot 0.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 7, 0, 0, 0, -1],
                pointers: [{ name: 'h', index: 5, color: 'orange' }],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'mismatch' },
                ],
                lifted: [5],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' }, { index: 5, state: 'mismatch' },
                ],
              },
            ],
            message: { text: 'Collision at slot 5', tone: 'warning' },
          },
        },
        {
          line: 11,
          iteration: 3,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 7, 0, 0, 0, -1],
            used: [false, true, false, false, false, true],
            found: false,
            i: 2,
            h: 0,
          },
          note: 'used[0] is false, so slot 0 is empty. The condition is false, so stop probing.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 7, 0, 0, 0, -1],
                pointers: [{ name: 'h', index: 0, color: 'orange' }],
                cells: [
                  { index: 0, state: 'compare' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' },
                ],
                lifted: [0],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, true],
                cells: [
                  { index: 0, state: 'compare' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 14,
          iteration: 3,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 7, 0, 0, 0, -1],
            used: [false, true, false, false, false, true],
            found: false,
            i: 2,
            h: 0,
          },
          note: 'used[0] is false, so 5 is new. Skip the if and store it.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 7, 0, 0, 0, -1],
                pointers: [{ name: 'h', index: 0, color: 'orange' }],
                cells: [
                  { index: 0, state: 'active' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' },
                ],
                lifted: [0],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, true],
                cells: [
                  { index: 0, state: 'active' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 18,
          iteration: 3,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 7, 0, 0, 0, -1],
            used: [false, true, false, false, false, true],
            found: false,
            i: 2,
            h: 0,
          },
          note: 'Mark slot 0 as taken: used[0] = true.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 7, 0, 0, 0, -1],
                pointers: [{ name: 'h', index: 0, color: 'orange' }],
                cells: [
                  { index: 0, state: 'active' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' },
                ],
                lifted: [0],
              },
              {
                id: 'used',
                label: 'used',
                values: [false, true, false, false, false, true],
                cells: [
                  { index: 0, state: 'active' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 19,
          iteration: 3,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [0, 7, 0, 0, 0, -1],
            used: [true, true, false, false, false, true],
            found: false,
            i: 2,
            h: 0,
          },
          note: 'Store 5 in keys[0].',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 2, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'active' }],
                lifted: [2],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [0, 7, 0, 0, 0, -1],
                pointers: [{ name: 'h', index: 0, color: 'orange' }],
                cells: [
                  { index: 0, state: 'active' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' },
                ],
                lifted: [0],
              },
              {
                id: 'used',
                label: 'used',
                values: [true, true, false, false, false, true],
                cells: [
                  { index: 0, state: 'active' }, { index: 2, state: 'dim' }, { index: 3, state: 'dim' },
                  { index: 4, state: 'dim' },
                ],
              },
            ],
          },
        },
        {
          line: 9,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [5, 7, 0, 0, 0, -1],
            used: [true, true, false, false, false, true],
            found: false,
            i: 3,
          },
          note: 'i++ makes i = 3. Check 3 < 3: false, so the loop ends.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                pointers: [{ name: 'i', index: 3, color: 'blue' }],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' }],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [5, 7, 0, 0, 0, -1],
                cells: [{ index: 2, state: 'dim' }, { index: 3, state: 'dim' }, { index: 4, state: 'dim' }],
              },
              {
                id: 'used',
                label: 'used',
                values: [true, true, false, false, false, true],
                cells: [{ index: 2, state: 'dim' }, { index: 3, state: 'dim' }, { index: 4, state: 'dim' }],
              },
            ],
            message: { text: 'Loop finished', tone: 'info' },
          },
        },
        {
          line: 21,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [5, 7, 0, 0, 0, -1],
            used: [true, true, false, false, false, true],
            found: false,
          },
          note: 'No value showed up twice. Before returning, free(keys) releases the keys array.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' }],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [5, 7, 0, 0, 0, -1],
                cells: [{ index: 2, state: 'dim' }, { index: 3, state: 'dim' }, { index: 4, state: 'dim' }],
              },
              {
                id: 'used',
                label: 'used',
                values: [true, true, false, false, false, true],
                cells: [{ index: 2, state: 'dim' }, { index: 3, state: 'dim' }, { index: 4, state: 'dim' }],
              },
            ],
          },
        },
        {
          line: 22,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [5, 7, 0, 0, 0, -1],
            used: [true, true, false, false, false, true],
            found: false,
          },
          note: 'free(used) releases the used array.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' }],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [5, 7, 0, 0, 0, -1],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [true, true, false, false, false, true],
                cells: [{ index: 2, state: 'dim' }, { index: 3, state: 'dim' }, { index: 4, state: 'dim' }],
              },
            ],
          },
        },
        {
          line: 23,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [5, 7, 0, 0, 0, -1],
            used: [true, true, false, false, false, true],
            found: false,
          },
          note: 'Return found, which is false.',
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' }],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [5, 7, 0, 0, 0, -1],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [true, true, false, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Memory freed', tone: 'info' },
          },
        },
        {
          line: 24,
          vars: {
            nums: [-1, 7, 5],
            numsSize: 3,
            cap: 6,
            keys: [5, 7, 0, 0, 0, -1],
            used: [true, true, false, false, false, true],
            found: false,
          },
          note: 'hasDuplicate returns false.',
          returned: false,
          visual: {
            arrays: [
              {
                id: 'nums',
                label: 'nums',
                values: [-1, 7, 5],
                cells: [{ index: 0, state: 'done' }, { index: 1, state: 'done' }, { index: 2, state: 'done' }],
              },
              {
                id: 'keys',
                label: 'keys',
                values: [5, 7, 0, 0, 0, -1],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                ],
              },
              {
                id: 'used',
                label: 'used',
                values: [true, true, false, false, false, true],
                cells: [
                  { index: 0, state: 'dim' }, { index: 1, state: 'dim' }, { index: 2, state: 'dim' },
                  { index: 3, state: 'dim' }, { index: 4, state: 'dim' }, { index: 5, state: 'dim' },
                ],
              },
            ],
            message: { text: 'Returned false', tone: 'info' },
          },
        },
      ],
    },
  ],
};

// ════════════════════════════════ The problem ════════════════════════════════
export const containsDuplicate: Problem = {
  id: 'contains-duplicate',
  title: 'Contains Duplicate',
  difficulty: 'Easy',
  category: 'Arrays & Hashing',
  url: 'https://neetcode.io/problems/duplicate-integer',
  description:
    'Given an integer array nums, return true if any value appears more than once in the array, otherwise return false.',
  solutions: [sorting, hashSet],
};
