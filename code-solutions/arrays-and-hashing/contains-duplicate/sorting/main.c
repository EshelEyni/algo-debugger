/*
 * Contains Duplicate - Solution 1: Sorting
 * NeetCode 150 · Arrays & Hashing
 *
 * Question: does any value appear at least twice in the array?
 *
 * Idea: sort the array. Equal values then sit next to each other.
 * One pass compares each value with the one before it.
 *
 * Time:  O(n log n)
 * Space: O(1) extra (qsort sorts in place)
 *
 * Build: build.bat
 * Run:   contains-duplicate-sorting.exe
 */

#include <stdbool.h> /* bool, true, false */
#include <stdio.h>   /* printf */
#include <stdlib.h>  /* qsort */

/* ───────────────────────── The solution (same code as in the app) ───────────────────────── */

/*
 * qsort calls this to compare two elements.
 * qsort does not know the element type, so it passes plain addresses (const void *).
 * We cast each address to (const int *), then use * to read the int stored there.
 * Return negative if x < y, 0 if equal, positive if x > y.
 */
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
    printArray(nums, numsSize); /* print first: hasDuplicate sorts (changes) the array */
    printf("\n");

    bool result = hasDuplicate(nums, numsSize);

    printf("  sorted:   nums = ");
    printArray(nums, numsSize);
    printf("\n");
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
    int nums3[] = {5, 1, 4, 1};
    int nums4[] = {7};

    int passed = 0;
    int total = 4;
    passed += runCase("Example 1", nums1, LENGTH(nums1), true);
    passed += runCase("Example 2", nums2, LENGTH(nums2), false);
    passed += runCase("Unsorted with a duplicate", nums3, LENGTH(nums3), true);
    passed += runCase("Single element", nums4, LENGTH(nums4), false);

    printf("%d/%d passed\n", passed, total);
    return passed == total ? 0 : 1; /* exit code 0 means success */
}
