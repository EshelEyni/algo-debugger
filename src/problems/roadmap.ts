import type { Difficulty } from '../types/trace';

/**
 * The NeetCode 150 roadmap: names only, in NeetCode's order.
 * The explorer lists every problem here. A problem becomes "ready" (clickable)
 * when a file in src/problems/ exports a Problem whose `id` equals the id below.
 *
 * The id is the title in lowercase, with every run of other characters
 * replaced by one dash: "Two Sum" → "two-sum", "Pow(x, n)" → "pow-x-n".
 */

export interface RoadmapEntry {
  /** Position in the NeetCode 150 list (1 to 150). */
  num: number;
  id: string;
  title: string;
  category: string;
  difficulty: Difficulty;
}

type Row = [title: string, difficulty: 'E' | 'M' | 'H'];

const TOPICS: [category: string, problems: Row[]][] = [
  ['Arrays & Hashing', [
    ['Contains Duplicate', 'E'],
    ['Valid Anagram', 'E'],
    ['Two Sum', 'E'],
    ['Group Anagrams', 'M'],
    ['Top K Frequent Elements', 'M'],
    ['Encode and Decode Strings', 'M'],
    ['Product of Array Except Self', 'M'],
    ['Valid Sudoku', 'M'],
    ['Longest Consecutive Sequence', 'M'],
  ]],
  ['Two Pointers', [
    ['Valid Palindrome', 'E'],
    ['Two Sum II - Input Array Is Sorted', 'M'],
    ['3Sum', 'M'],
    ['Container With Most Water', 'M'],
    ['Trapping Rain Water', 'H'],
  ]],
  ['Sliding Window', [
    ['Best Time to Buy and Sell Stock', 'E'],
    ['Longest Substring Without Repeating Characters', 'M'],
    ['Longest Repeating Character Replacement', 'M'],
    ['Permutation in String', 'M'],
    ['Minimum Window Substring', 'H'],
    ['Sliding Window Maximum', 'H'],
  ]],
  ['Stack', [
    ['Valid Parentheses', 'E'],
    ['Min Stack', 'M'],
    ['Evaluate Reverse Polish Notation', 'M'],
    ['Generate Parentheses', 'M'],
    ['Daily Temperatures', 'M'],
    ['Car Fleet', 'M'],
    ['Largest Rectangle in Histogram', 'H'],
  ]],
  ['Binary Search', [
    ['Binary Search', 'E'],
    ['Search a 2D Matrix', 'M'],
    ['Koko Eating Bananas', 'M'],
    ['Find Minimum in Rotated Sorted Array', 'M'],
    ['Search in Rotated Sorted Array', 'M'],
    ['Time Based Key-Value Store', 'M'],
    ['Median of Two Sorted Arrays', 'H'],
  ]],
  ['Linked List', [
    ['Reverse Linked List', 'E'],
    ['Merge Two Sorted Lists', 'E'],
    ['Linked List Cycle', 'E'],
    ['Reorder List', 'M'],
    ['Remove Nth Node From End of List', 'M'],
    ['Copy List With Random Pointer', 'M'],
    ['Add Two Numbers', 'M'],
    ['Find the Duplicate Number', 'M'],
    ['LRU Cache', 'M'],
    ['Merge k Sorted Lists', 'H'],
    ['Reverse Nodes in k-Group', 'H'],
  ]],
  ['Trees', [
    ['Invert Binary Tree', 'E'],
    ['Maximum Depth of Binary Tree', 'E'],
    ['Diameter of Binary Tree', 'E'],
    ['Balanced Binary Tree', 'E'],
    ['Same Tree', 'E'],
    ['Subtree of Another Tree', 'E'],
    ['Lowest Common Ancestor of a Binary Search Tree', 'M'],
    ['Binary Tree Level Order Traversal', 'M'],
    ['Binary Tree Right Side View', 'M'],
    ['Count Good Nodes in Binary Tree', 'M'],
    ['Validate Binary Search Tree', 'M'],
    ['Kth Smallest Element in a BST', 'M'],
    ['Construct Binary Tree from Preorder and Inorder Traversal', 'M'],
    ['Binary Tree Maximum Path Sum', 'H'],
    ['Serialize and Deserialize Binary Tree', 'H'],
  ]],
  ['Heap / Priority Queue', [
    ['Kth Largest Element in a Stream', 'E'],
    ['Last Stone Weight', 'E'],
    ['K Closest Points to Origin', 'M'],
    ['Kth Largest Element in an Array', 'M'],
    ['Task Scheduler', 'M'],
    ['Design Twitter', 'M'],
    ['Find Median from Data Stream', 'H'],
  ]],
  ['Backtracking', [
    ['Subsets', 'M'],
    ['Combination Sum', 'M'],
    ['Combination Sum II', 'M'],
    ['Permutations', 'M'],
    ['Subsets II', 'M'],
    ['Word Search', 'M'],
    ['Palindrome Partitioning', 'M'],
    ['Letter Combinations of a Phone Number', 'M'],
    ['N-Queens', 'H'],
  ]],
  ['Tries', [
    ['Implement Trie (Prefix Tree)', 'M'],
    ['Design Add and Search Words Data Structure', 'M'],
    ['Word Search II', 'H'],
  ]],
  ['Graphs', [
    ['Number of Islands', 'M'],
    ['Max Area of Island', 'M'],
    ['Clone Graph', 'M'],
    ['Walls and Gates', 'M'],
    ['Rotting Oranges', 'M'],
    ['Pacific Atlantic Water Flow', 'M'],
    ['Surrounded Regions', 'M'],
    ['Course Schedule', 'M'],
    ['Course Schedule II', 'M'],
    ['Graph Valid Tree', 'M'],
    ['Number of Connected Components in an Undirected Graph', 'M'],
    ['Redundant Connection', 'M'],
    ['Word Ladder', 'H'],
  ]],
  ['Advanced Graphs', [
    ['Network Delay Time', 'M'],
    ['Reconstruct Itinerary', 'H'],
    ['Min Cost to Connect All Points', 'M'],
    ['Swim in Rising Water', 'H'],
    ['Alien Dictionary', 'H'],
    ['Cheapest Flights Within K Stops', 'M'],
  ]],
  ['1-D Dynamic Programming', [
    ['Climbing Stairs', 'E'],
    ['Min Cost Climbing Stairs', 'E'],
    ['House Robber', 'M'],
    ['House Robber II', 'M'],
    ['Longest Palindromic Substring', 'M'],
    ['Palindromic Substrings', 'M'],
    ['Decode Ways', 'M'],
    ['Coin Change', 'M'],
    ['Maximum Product Subarray', 'M'],
    ['Word Break', 'M'],
    ['Longest Increasing Subsequence', 'M'],
    ['Partition Equal Subset Sum', 'M'],
  ]],
  ['2-D Dynamic Programming', [
    ['Unique Paths', 'M'],
    ['Longest Common Subsequence', 'M'],
    ['Best Time to Buy and Sell Stock with Cooldown', 'M'],
    ['Coin Change II', 'M'],
    ['Target Sum', 'M'],
    ['Interleaving String', 'M'],
    ['Longest Increasing Path in a Matrix', 'H'],
    ['Distinct Subsequences', 'H'],
    ['Edit Distance', 'M'],
    ['Burst Balloons', 'H'],
    ['Regular Expression Matching', 'H'],
  ]],
  ['Greedy', [
    ['Maximum Subarray', 'M'],
    ['Jump Game', 'M'],
    ['Jump Game II', 'M'],
    ['Gas Station', 'M'],
    ['Hand of Straights', 'M'],
    ['Merge Triplets to Form Target Triplet', 'M'],
    ['Partition Labels', 'M'],
    ['Valid Parenthesis String', 'M'],
  ]],
  ['Intervals', [
    ['Insert Interval', 'M'],
    ['Merge Intervals', 'M'],
    ['Non-overlapping Intervals', 'M'],
    ['Meeting Rooms', 'E'],
    ['Meeting Rooms II', 'M'],
    ['Minimum Interval to Include Each Query', 'H'],
  ]],
  ['Math & Geometry', [
    ['Rotate Image', 'M'],
    ['Spiral Matrix', 'M'],
    ['Set Matrix Zeroes', 'M'],
    ['Happy Number', 'E'],
    ['Plus One', 'E'],
    ['Pow(x, n)', 'M'],
    ['Multiply Strings', 'M'],
    ['Detect Squares', 'M'],
  ]],
  ['Bit Manipulation', [
    ['Single Number', 'E'],
    ['Number of 1 Bits', 'E'],
    ['Counting Bits', 'E'],
    ['Reverse Bits', 'E'],
    ['Missing Number', 'E'],
    ['Sum of Two Integers', 'M'],
    ['Reverse Integer', 'M'],
  ]],
];

const DIFFICULTY: Record<Row[1], Difficulty> = { E: 'Easy', M: 'Medium', H: 'Hard' };

/** "Pow(x, n)" → "pow-x-n". Problem files must use this as their id. */
export const toId = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const CATEGORIES: string[] = TOPICS.map(([category]) => category);

export const ROADMAP: RoadmapEntry[] = TOPICS.flatMap(([category, rows]) =>
  rows.map(([title, d]) => ({ num: 0, id: toId(title), title, category, difficulty: DIFFICULTY[d] })),
).map((entry, i) => ({ ...entry, num: i + 1 }));
