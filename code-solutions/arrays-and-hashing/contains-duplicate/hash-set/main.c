/*
 * Contains Duplicate - Solution 2: Hash Set
 * NeetCode 150 · Arrays & Hashing
 *
 * Question: does any value appear at least twice in the array?
 *
 * Idea: walk the array once. Keep a set of values seen so far.
 * If the current value is already in the set, it is a duplicate.
 * C has no built-in hash set, so we build a small one:
 *   keys[] holds the stored values, used[] marks which slots are taken.
 *   A collision moves to the next slot (linear probing).
 *
 * Time:  O(n) on average
 * Space: O(n)
 *
 * Build: build.bat
 * Run:   contains-duplicate-hash-set.exe
 */

#include <stdbool.h> /* bool, true, false */
#include <stdio.h>   /* printf */
#include <stdlib.h>  /* calloc, free */

/* ───────────────────────── The solution (same code as in the app) ───────────────────────── */

bool hasDuplicate(int *nums, int numsSize) {
    int cap = numsSize * 2;                    /* twice the size keeps the table half empty */
    int *keys = calloc(cap, sizeof(int));      /* calloc fills the memory with zeros */
    bool *used = calloc(cap, sizeof(bool));    /* all slots start as false (empty) */
    bool found = false;
    for (int i = 0; i < numsSize; i++) {
        int h = ((nums[i] % cap) + cap) % cap; /* slot in 0..cap-1, also for negative numbers */
        while (used[h] && keys[h] != nums[i]) {
            h = (h + 1) % cap;                 /* slot taken by another value: try the next one */
        }
        if (used[h]) {
            found = true;                      /* this value is already in the set */
            break;
        }
        used[h] = true;
        keys[h] = nums[i];
    }
    free(keys);                                /* give back the memory from calloc */
    free(used);
    return found;
}

/* ───────────────────────── Test program ───────────────────────── */

/* Print an array like [1, 2, 3, 3]. */
static void printArray(const int *nums, int numsSize) {
    printf("[");
    for (int i = 0; i < numsSize; i++) {
        printf(i == 0 ? "%d" : ", %d", nums[i]);
    }
    printf("]");
}

/*
 * Run one test case and print the result.
 * Returns 1 if the answer matches the expected value, 0 if not.
 */
static int runCase(const char *name, int *nums, int numsSize, bool expected) {
    printf("%s\n", name);
    printf("  input:    nums = ");
    printArray(nums, numsSize);
    printf("\n");

    bool result = hasDuplicate(nums, numsSize);

    printf("  result:   %s\n", result ? "true" : "false");
    printf("  expected: %s\n", expected ? "true" : "false");
    printf("  %s\n\n", result == expected ? "PASS" : "FAIL");
    return result == expected;
}

/*
 * Number of elements in a real array (not a pointer).
 * sizeof(arr) is the size of the whole array in bytes.
 * sizeof(arr[0]) is the size of one element.
 * This only works where arr is declared as an array, like in main.
 * Inside hasDuplicate, nums is just a pointer, so the size must be passed in.
 */
#define LENGTH(arr) ((int)(sizeof(arr) / sizeof((arr)[0])))

int main(void) {
    /* Each test array lives on the stack of main.
       When we pass nums1 to a function, C passes the address of its first element (an int *). */
    int nums1[] = {1, 2, 3, 3};
    int nums2[] = {1, 2, 3, 4};
    int nums3[] = {-3, 5, -3};   /* negative values use the ((x % cap) + cap) % cap fix */
    int nums4[] = {0, 8, 16, 8}; /* 0, 8 and 16 all land in slot 0 (cap = 8): collisions */

    int passed = 0;
    int total = 4;
    passed += runCase("Example 1", nums1, LENGTH(nums1), true);
    passed += runCase("Example 2", nums2, LENGTH(nums2), false);
    passed += runCase("Negative numbers", nums3, LENGTH(nums3), true);
    passed += runCase("Collisions", nums4, LENGTH(nums4), true);

    printf("%d/%d passed\n", passed, total);
    return passed == total ? 0 : 1; /* exit code 0 means success */
}
